import * as THREE from "three";
import { AspectRatio, CaptionItem, CompositionTemplate, ResolutionOption } from "./types";

export const PERMANENT_WATERMARK_TEXT = "Create By MuridC2V KeJaa";

export function getCanvasDimensions(
  ratio: AspectRatio,
  longestSide: ResolutionOption
): { width: number; height: number } {
  let width: number = longestSide;
  let height: number = longestSide;

  if (ratio === "9:16") {
    height = longestSide;
    width = Math.round((longestSide * 9) / 16);
  } else if (ratio === "16:9") {
    width = longestSide;
    height = Math.round((longestSide * 9) / 16);
  } else if (ratio === "4:5") {
    height = longestSide;
    width = Math.round((longestSide * 4) / 5);
  }

  if (width % 2 !== 0) width += 1;
  if (height % 2 !== 0) height += 1;

  return { width, height };
}

export interface PhotoDrawOptions {
  radius?: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  placeholderBg?: string;
  placeholderLabel?: string;
}

export type Action2DPose =
  | "idle"
  | "walk"
  | "run"
  | "talk"
  | "point"
  | "surrender"
  | "type"
  | "stanceLow"
  | "kick"
  | "slash"
  | "wave";

export type CharacterExpression = "neutral" | "shock" | "serious" | "happy" | "fierce";
export type HeadgearStyle = "none" | "cap" | "hijab" | "headband" | "tigerMask";

export interface Character2DOptions {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  action?: Action2DPose;
  t?: number;
  skinColor?: string;
  hairColor?: string;
  shirtColor?: string;
  pantsColor?: string;
  accentColor?: string;
  outlineColor?: string;
  expression?: CharacterExpression;
  headgear?: HeadgearStyle;
  label?: string;
}

export interface Camera2DOptions {
  x?: number;
  y?: number;
  zoom?: number;
  shake?: number;
  t?: number;
  rotation?: number;
}

export interface Studio2DHelpers {
  clamp: (v: number, min?: number, max?: number) => number;
  lerp: (a: number, b: number, u: number) => number;
  easeInOut: (v: number) => number;
  easeOut: (v: number) => number;
  easeOutCubic: (v: number) => number;
  easeInOutCubic: (v: number) => number;
  spring: (elapsed: number, freq?: number, damping?: number) => number;
  stagger: (
    now: number,
    start: number,
    count: number,
    stepDelay: number,
    durStep: number
  ) => number[];
  drawPhoto: (
    ctx: CanvasRenderingContext2D,
    img: unknown,
    x: number,
    y: number,
    w: number,
    h: number,
    opts?: number | PhotoDrawOptions
  ) => void;
  cam: (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    opts: Camera2DOptions,
    drawScene: () => void
  ) => void;
  char: (ctx: CanvasRenderingContext2D, opts: Character2DOptions) => void;
  chatCard: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    opts: {
      title?: string;
      userMsg?: string;
      aiMsg?: string;
      accent?: string;
      progress?: number;
    }
  ) => void;
  noteSheet: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    opts: {
      title?: string;
      lines?: string[];
      accent?: string;
      tilt?: number;
    }
  ) => void;
  slashFx: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    len: number,
    angle?: number,
    color?: string,
    alpha?: number
  ) => void;
  iso: (bx: number, by: number, ix: number, iy: number, iz?: number, bw?: number, bh?: number) => {
    x: number;
    y: number;
  };
  badge: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    bg?: string,
    fg?: string
  ) => void;
}

export const STUDIO_2D_HELPERS: Studio2DHelpers = {
  clamp: (v, min = 0, max = 1) => Math.max(min, Math.min(max, v)),
  lerp: (a, b, u) => a + (b - a) * u,
  easeInOut: (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  easeOut: (v) => {
    const x = Math.max(0, Math.min(1, v));
    return 1 - Math.pow(1 - x, 3);
  },
  easeOutCubic: (v) => {
    const x = Math.max(0, Math.min(1, v));
    return 1 - Math.pow(1 - x, 3);
  },
  easeInOutCubic: (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  },
  spring: (elapsed, freq = 13, damping = 5.2) => {
    if (elapsed <= 0) return 0;
    const x = Math.max(0, Math.min(1, elapsed * 2.1));
    return 1 - Math.exp(-damping * x) * Math.cos(freq * x);
  },
  stagger: (now, start, count, stepDelay, durStep) => {
    const list: number[] = [];
    for (let i = 0; i < count; i++) {
      const t0 = start + i * stepDelay;
      const x = Math.max(0, Math.min(1, (now - t0) / Math.max(0.0001, durStep)));
      list.push(1 - Math.pow(1 - x, 3));
    }
    return list;
  },
  drawPhoto: (ctx, img, x, y, w, h, opts = {}) => {
    const radius = typeof opts === "number" ? opts : opts.radius ?? 14;
    const zoom = typeof opts === "object" && opts.zoom ? opts.zoom : 1;
    const panX = typeof opts === "object" && opts.panX ? opts.panX : 0;
    const panY = typeof opts === "object" && opts.panY ? opts.panY : 0;
    const placeholderBg = (typeof opts === "object" && opts.placeholderBg) || "#1A202C";
    const placeholderLabel = (typeof opts === "object" && opts.placeholderLabel) || "SLOT FOTO";

    const drawable = img as
      | (CanvasImageSource & {
          width?: number;
          height?: number;
          naturalWidth?: number;
          naturalHeight?: number;
        })
      | null
      | undefined;

    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.clip();

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const imgW = drawable ? drawable.naturalWidth || drawable.width || 0 : 0;
    const imgH = drawable ? drawable.naturalHeight || drawable.height || 0 : 0;

    if (drawable && imgW > 0 && imgH > 0) {
      const baseScale = Math.max(w / imgW, h / imgH);
      const drawW = imgW * baseScale * zoom;
      const drawH = imgH * baseScale * zoom;
      const dx = x + (w - drawW) * 0.5 + panX * (drawW - w) * 0.5;
      const dy = y + (h - drawH) * 0.5 + panY * (drawH - h) * 0.5;
      ctx.drawImage(drawable, dx, dy, drawW, drawH);
    } else {
      ctx.fillStyle = placeholderBg;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);

      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.font = `600 ${Math.max(11, Math.round(Math.min(w, h) * 0.08))}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(placeholderLabel, x + w / 2, y + h / 2);
    }

    ctx.restore();
  },
  cam: (ctx, W, H, opts, drawScene) => {
    const focusX = opts.x ?? W * 0.5;
    const focusY = opts.y ?? H * 0.5;
    const zoom = Math.max(0.4, opts.zoom ?? 1);
    const shake = opts.shake ?? 0;
    const curT = opts.t ?? 0;
    const rot = opts.rotation ?? 0;

    const sx = shake > 0 ? Math.sin(curT * 47) * shake * 12 : 0;
    const sy = shake > 0 ? Math.cos(curT * 59) * shake * 12 : 0;

    ctx.save();
    ctx.translate(W * 0.5 + sx, H * 0.5 + sy);
    if (rot !== 0) ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-focusX, -focusY);
    drawScene();
    ctx.restore();
  },
  char: (ctx, opts) => {
    const x = opts.x ?? 0;
    const y = opts.y ?? 0;
    const scale = opts.scale ?? 1;
    const flipX = opts.flipX ? -1 : 1;
    const action = opts.action ?? "idle";
    const curT = opts.t ?? 0;
    const skin = opts.skinColor ?? "#F5CBA7";
    const hair = opts.hairColor ?? "#1E293B";
    const shirt = opts.shirtColor ?? "#3B82F6";
    const pants = opts.pantsColor ?? "#1E293B";
    const accent = opts.accentColor ?? "#FACC15";
    const outline = opts.outlineColor ?? "#0F172A";
    const expr = opts.expression ?? "neutral";
    const headgear = opts.headgear ?? "none";

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * flipX, scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    let bobY = Math.sin(curT * 3) * 3;
    let bodyLean = 0;
    let leftLegAng = 0;
    let rightLegAng = 0;
    let leftArmAng = 0.15;
    let rightArmAng = -0.15;
    let kickExt = 0;
    let slashSwing = 0;

    if (action === "walk" || action === "run") {
      const spd = action === "run" ? 14 : 8.5;
      const amp = action === "run" ? 0.72 : 0.45;
      bobY = -Math.abs(Math.sin(curT * spd)) * (action === "run" ? 12 : 7);
      bodyLean = action === "run" ? 0.18 : 0.08;
      leftLegAng = Math.sin(curT * spd) * amp;
      rightLegAng = -Math.sin(curT * spd) * amp;
      leftArmAng = -Math.sin(curT * spd) * amp * 0.85;
      rightArmAng = Math.sin(curT * spd) * amp * 0.85;
    } else if (action === "stanceLow") {
      bobY = 18 + Math.sin(curT * 5) * 3;
      bodyLean = 0.14;
      leftLegAng = 0.45;
      rightLegAng = -0.45;
      leftArmAng = -0.95;
      rightArmAng = -1.25;
    } else if (action === "kick") {
      bobY = 6;
      bodyLean = -0.22;
      leftLegAng = 0.25;
      rightLegAng = -1.15;
      kickExt = 1;
      leftArmAng = -0.7;
      rightArmAng = 0.6;
    } else if (action === "slash") {
      bobY = 5;
      bodyLean = 0.24;
      leftLegAng = 0.35;
      rightLegAng = -0.35;
      rightArmAng = -1.65 + Math.sin(curT * 18) * 0.45;
      slashSwing = 1;
    } else if (action === "surrender") {
      bobY = Math.sin(curT * 7) * 4;
      leftArmAng = -2.55;
      rightArmAng = -2.55;
    } else if (action === "talk") {
      bobY = Math.sin(curT * 5) * 4;
      rightArmAng = -0.75 + Math.sin(curT * 7) * 0.35;
    } else if (action === "point") {
      rightArmAng = -1.45;
    } else if (action === "type") {
      bobY = 4;
      leftArmAng = -0.85 + Math.sin(curT * 16) * 0.12;
      rightArmAng = -0.85 + Math.cos(curT * 16) * 0.12;
    } else if (action === "wave") {
      rightArmAng = -2.35 + Math.sin(curT * 10) * 0.35;
    }

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bobY);

    // Legs
    const drawLimb = (
      lx: number,
      ly: number,
      ang: number,
      len: number,
      thick: number,
      col: string,
      isKick = false
    ) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      const actualLen = isKick ? len * 1.35 : len;
      ctx.beginPath();
      ctx.roundRect(-thick / 2, 0, thick, actualLen, thick / 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawLimb(-11, -46, leftLegAng, 44, 14, pants, false);
    drawLimb(11, -46, rightLegAng, 44, 14, pants, kickExt > 0);

    // Torso
    ctx.save();
    ctx.translate(0, -48);
    ctx.rotate(bodyLean);

    ctx.fillStyle = shirt;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-20, -46, 40, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Accent trim
    ctx.fillStyle = accent;
    ctx.fillRect(-16, -42, 32, 6);

    // Arms
    drawLimb(-23, -38, leftArmAng, 36, 12, shirt, false);
    drawLimb(23, -38, rightArmAng, 36, 12, shirt, false);

    // Slash arc if action is slash
    if (slashSwing > 0) {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(28, -28, 42, -1.3, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    // Head
    ctx.save();
    ctx.translate(0, -68);

    if (headgear === "hijab") {
      ctx.fillStyle = shirt;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-24, -24, 48, 56, 20);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = skin;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-20, -20, 40, 38, 15);
    ctx.fill();
    ctx.stroke();

    // Hair / Headgear
    if (headgear === "cap") {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(-22, -24, 44, 14, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(6, -13, 24, 5);
    } else if (headgear === "headband") {
      ctx.fillStyle = accent;
      ctx.fillRect(-20, -14, 40, 7);
    } else if (headgear === "tigerMask") {
      ctx.fillStyle = accent;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-24, -24, 48, 32, 12);
      ctx.fill();
      ctx.stroke();
      // Tiger ears
      ctx.beginPath();
      ctx.moveTo(-20, -22);
      ctx.lineTo(-14, -36);
      ctx.lineTo(-4, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(20, -22);
      ctx.lineTo(14, -36);
      ctx.lineTo(4, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (headgear !== "hijab") {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.roundRect(-21, -24, 42, 15, [14, 14, 4, 4]);
      ctx.fill();
      ctx.stroke();
    }

    // Eyes & expression
    ctx.fillStyle = outline;
    if (expr === "shock") {
      ctx.beginPath();
      ctx.arc(-8, -1, 4.5, 0, Math.PI * 2);
      ctx.arc(8, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 10, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (expr === "fierce") {
      ctx.beginPath();
      ctx.arc(-8, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(8, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-14, -7);
      ctx.lineTo(-3, -3);
      ctx.moveTo(14, -7);
      ctx.lineTo(3, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-7, 10);
      ctx.lineTo(7, 8);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(8, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      if (expr === "happy") {
        ctx.arc(0, 7, 6, 0.1 * Math.PI, 0.9 * Math.PI);
      } else {
        ctx.moveTo(-5, 9);
        ctx.lineTo(5, 9);
      }
      ctx.stroke();
    }

    ctx.restore(); // head
    ctx.restore(); // torso
    ctx.restore(); // root
  },
  chatCard: (ctx, x, y, w, h, opts) => {
    const accent = opts.accent ?? "#3B82F6";
    const prog = Math.max(0, Math.min(1, opts.progress ?? 1));
    ctx.save();
    ctx.fillStyle = "#171A21";
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 34, [16, 16, 0, 0]);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 13px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.title ?? "Asisten AI", x + 14, y + 17);

    if (opts.userMsg) {
      ctx.fillStyle = "#2563EB";
      ctx.beginPath();
      ctx.roundRect(x + w * 0.25, y + 48, w * 0.68, 34, 10);
      ctx.fill();
      ctx.fillStyle = "#F9FAFB";
      ctx.font = "500 12px sans-serif";
      ctx.fillText(opts.userMsg.slice(0, 44), x + w * 0.28, y + 65);
    }

    if (opts.aiMsg && prog > 0.15) {
      const full = opts.aiMsg;
      const shown = full.slice(0, Math.max(1, Math.floor(full.length * prog)));
      ctx.fillStyle = "#242933";
      ctx.beginPath();
      ctx.roundRect(x + 14, y + 94, w * 0.78, Math.max(44, h - 112), 10);
      ctx.fill();
      ctx.fillStyle = "#E5E7EB";
      ctx.font = "500 12px sans-serif";
      ctx.fillText(shown.slice(0, 48), x + 24, y + 114);
      if (shown.length > 48) {
        ctx.fillText(shown.slice(48, 96), x + 24, y + 134);
      }
    }
    ctx.restore();
  },
  noteSheet: (ctx, x, y, w, h, opts) => {
    const tilt = opts.tilt ?? 0;
    const accent = opts.accent ?? "#3B82F6";
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(tilt);
    ctx.fillStyle = "#F8FAFC";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.stroke();

    // Ruled lines
    ctx.strokeStyle = "rgba(59, 130, 246, 0.22)";
    ctx.lineWidth = 1;
    for (let ly = -h / 2 + 44; ly < h / 2 - 14; ly += 22) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 14, ly);
      ctx.lineTo(w / 2 - 14, ly);
      ctx.stroke();
    }

    ctx.fillStyle = accent;
    ctx.font = "700 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(opts.title ?? "Catatan", -w / 2 + 16, -h / 2 + 24);

    ctx.fillStyle = "#0F172A";
    ctx.font = "500 12px sans-serif";
    (opts.lines ?? []).forEach((line, idx) => {
      ctx.fillText(line, -w / 2 + 16, -h / 2 + 58 + idx * 22);
    });
    ctx.restore();
  },
  slashFx: (ctx, x, y, len, angle = -0.45, color = "#FACC15", alpha = 0.9) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(0, -len * 0.14, len / 2, 0);
    ctx.stroke();
    ctx.restore();
  },
  iso: (bx, by, ix, iy, iz = 0, bw = 280, bh = 150) => ({
    x: bx + (ix - iy) * (bw * 0.42),
    y: by + (ix + iy) * (bh * 0.42) - iz,
  }),
  badge: (ctx, x, y, text, bg = "#2563EB", fg = "#F9FAFB") => {
    ctx.save();
    ctx.font = "600 12px monospace";
    const padX = 12;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 26;
    ctx.fillStyle = bg;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  },
};

export type CharacterAction = "idle" | "walk" | "run" | "wave" | "talk" | "jump";

export interface CharacterRig {
  group: THREE.Group;
  setPose: (opts: {
    t: number;
    action?: CharacterAction;
    x?: number;
    y?: number;
    z?: number;
    rotY?: number;
    scale?: number;
  }) => void;
}

export interface Studio3DHelpers {
  setBg: (
    scene: THREE.Scene,
    opts:
      | string
      | {
          type?: "solid" | "gradient" | "grid" | "sky" | "sunset";
          top?: string;
          bottom?: string;
          bg?: string;
          line?: string;
          accent?: string;
        }
  ) => void;
  tex: (
    pattern: "grid" | "wood" | "stone" | "grass" | "paper" | "dots" | "stripes",
    opts?: {
      fg?: string;
      bg?: string;
      accent?: string;
      repeatX?: number;
      repeatY?: number;
    }
  ) => THREE.CanvasTexture | null;
  mat: (opts: {
    color?: string;
    pattern?: "grid" | "wood" | "stone" | "grass" | "paper" | "dots" | "stripes";
    fg?: string;
    bg?: string;
    accent?: string;
    repeatX?: number;
    repeatY?: number;
    roughness?: number;
    metalness?: number;
    emissive?: string;
    emissiveIntensity?: number;
  }) => THREE.MeshStandardMaterial;
  createCharacter: (opts?: {
    shirtColor?: string;
    pantsColor?: string;
    skinColor?: string;
    hairColor?: string;
    accentColor?: string;
  }) => CharacterRig;
  addTree: (x?: number, y?: number, z?: number, scale?: number, canopyColor?: string) => THREE.Group;
  addPhoneMockup: (x?: number, y?: number, z?: number, accentColor?: string, label?: string) => THREE.Group;
}

const textureCache = new Map<string, THREE.CanvasTexture>();
const bgTextureCache = new Map<string, THREE.CanvasTexture>();

function getCachedPatternTexture(
  pattern: "grid" | "wood" | "stone" | "grass" | "paper" | "dots" | "stripes",
  fg: string,
  bg: string,
  accent: string,
  repeatX: number,
  repeatY: number
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const key = `${pattern}|${fg}|${bg}|${accent}|${repeatX}|${repeatY}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  if (!g) return null;

  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 256);

  if (pattern === "grid") {
    g.strokeStyle = fg;
    g.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
    g.fillStyle = accent;
    for (let x = 32; x < 256; x += 64) {
      for (let y = 32; y < 256; y += 64) {
        g.fillRect(x - 2.5, y - 2.5, 5, 5);
      }
    }
  } else if (pattern === "wood") {
    for (let y = 0; y < 256; y += 16) {
      g.fillStyle = (y / 16) % 2 === 0 ? fg : accent;
      g.fillRect(0, y, 256, 2);
      g.strokeStyle = fg;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, y + 8);
      g.bezierCurveTo(85, y + 4, 170, y + 12, 256, y + 8);
      g.stroke();
    }
  } else if (pattern === "stone") {
    g.strokeStyle = fg;
    g.lineWidth = 2;
    const rows = 4;
    const rowH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
      const offset = (r % 2) * 32;
      for (let x = offset; x <= 256; x += 64) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + rowH);
        g.stroke();
      }
    }
    g.fillStyle = accent;
    g.fillRect(12, 12, 18, 8);
    g.fillRect(148, 84, 22, 8);
  } else if (pattern === "grass") {
    g.fillStyle = fg;
    for (let x = 8; x < 256; x += 16) {
      for (let y = 12; y < 256; y += 20) {
        g.fillRect(x, y, 2, 8);
        g.fillRect(x + 4, y + 2, 2, 6);
      }
    }
    g.fillStyle = accent;
    for (let i = 20; i < 240; i += 52) {
      g.beginPath();
      g.arc(i, ((i * 37) % 220) + 18, 3, 0, Math.PI * 2);
      g.fill();
    }
  } else if (pattern === "paper") {
    g.fillStyle = fg;
    for (let i = 0; i < 420; i++) {
      const px = (i * 73) % 256;
      const py = (i * 137) % 256;
      g.fillRect(px, py, 2, 2);
    }
    g.strokeStyle = accent;
    g.lineWidth = 2;
    g.strokeRect(8, 8, 240, 240);
  } else if (pattern === "dots") {
    g.fillStyle = fg;
    for (let x = 16; x < 256; x += 24) {
      for (let y = 16; y < 256; y += 24) {
        g.beginPath();
        g.arc(x, y, 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = accent;
    g.beginPath();
    g.arc(128, 128, 6, 0, Math.PI * 2);
    g.fill();
  } else {
    g.strokeStyle = fg;
    g.lineWidth = 3;
    for (let y = 8; y < 256; y += 16) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
    }
    g.fillStyle = accent;
    g.fillRect(0, 120, 256, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, repeatX), Math.max(1, repeatY));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function getCachedBgTexture(opts: {
  type?: "solid" | "gradient" | "grid" | "sky" | "sunset";
  top?: string;
  bottom?: string;
  bg?: string;
  line?: string;
  accent?: string;
}): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const type = opts.type || "gradient";
  const top = opts.top || "#0F172A";
  const bottom = opts.bottom || "#1E3A8A";
  const bg = opts.bg || "#0F172A";
  const line = opts.line || "rgba(147,197,253,0.16)";
  const accent = opts.accent || "#3B82F6";

  const key = `${type}|${top}|${bottom}|${bg}|${line}|${accent}`;
  const existing = bgTextureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const g = canvas.getContext("2d");
  if (!g) return null;

  if (type === "sky") {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, top || "#1D4ED8");
    grad.addColorStop(0.65, "#60A5FA");
    grad.addColorStop(1, bottom || "#DBEAFE");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(255,255,255,0.25)";
    [
      [110, 115, 48],
      [290, 80, 38],
      [410, 155, 44],
    ].forEach(([cx, cy, r]) => {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.arc(cx + r * 0.7, cy + 4, r * 0.75, 0, Math.PI * 2);
      g.arc(cx - r * 0.7, cy + 5, r * 0.7, 0, Math.PI * 2);
      g.fill();
    });
  } else if (type === "sunset") {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, top || "#1E1B4B");
    grad.addColorStop(0.55, "#2563EB");
    grad.addColorStop(1, bottom || "#93C5FD");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(219, 234, 254, 0.22)";
    g.beginPath();
    g.arc(256, 260, 115, 0, Math.PI * 2);
    g.fill();
  } else if (type === "grid") {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = line;
    g.lineWidth = 2;
    for (let x = 0; x <= 512; x += 32) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y <= 512; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    g.fillStyle = accent;
    g.globalAlpha = 0.14;
    g.beginPath();
    g.arc(256, 220, 170, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  } else {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  bgTextureCache.set(key, tex);
  return tex;
}

export const STUDIO_3D_HELPERS: Studio3DHelpers = {
  setBg: (scene, opts) => {
    if (typeof opts === "string") {
      scene.background = new THREE.Color(opts);
      return;
    }
    if (!opts || opts.type === "solid") {
      scene.background = new THREE.Color(opts?.bg || opts?.top || "#111214");
      return;
    }
    const bgTex = getCachedBgTexture(opts);
    if (bgTex) {
      scene.background = bgTex;
    } else {
      scene.background = new THREE.Color(opts.bg || opts.top || "#111214");
    }
  },
  tex: (pattern, opts = {}) =>
    getCachedPatternTexture(
      pattern,
      opts.fg || "rgba(255,255,255,0.22)",
      opts.bg || "#1E293B",
      opts.accent || "#3B82F6",
      opts.repeatX ?? 2,
      opts.repeatY ?? 2
    ),
  mat: (opts = {}) => {
    const map = opts.pattern
      ? getCachedPatternTexture(
          opts.pattern,
          opts.fg || "rgba(255,255,255,0.22)",
          opts.bg || opts.color || "#1E293B",
          opts.accent || "#3B82F6",
          opts.repeatX ?? 2,
          opts.repeatY ?? 2
        )
      : null;

    return new THREE.MeshStandardMaterial({
      color: map ? "#FFFFFF" : opts.color || "#3B82F6",
      map: map || undefined,
      roughness: opts.roughness ?? 0.32,
      metalness: opts.metalness ?? 0.35,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : undefined,
      emissiveIntensity: opts.emissiveIntensity ?? 0.25,
    });
  },
  createCharacter: (opts = {}) => {
    const shirtColor = opts.shirtColor || "#3B82F6";
    const pantsColor = opts.pantsColor || "#1E293B";
    const skinColor = opts.skinColor || "#FDBA74";
    const hairColor = opts.hairColor || "#0F172A";
    const accentColor = opts.accentColor || "#93C5FD";

    const group = new THREE.Group();

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.72, 0.32),
      new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.35, metalness: 0.15 })
    );
    torso.position.set(0, 0.88, 0);
    group.add(torso);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.46, 0.46),
      new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.45, metalness: 0.05 })
    );
    head.position.set(0, 1.52, 0);
    group.add(head);

    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.16, 0.5),
      new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.5, metalness: 0.1 })
    );
    hair.position.set(0, 1.76, 0.01);
    group.add(hair);

    const eyeMat = new THREE.MeshBasicMaterial({ color: "#0F172A" });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
    leftEye.position.set(-0.11, 1.54, 0.23);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), eyeMat);
    rightEye.position.set(0.11, 1.54, 0.23);
    group.add(leftEye, rightEye);

    const badgeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.04),
      new THREE.MeshBasicMaterial({ color: accentColor })
    );
    badgeMesh.position.set(0, 0.96, 0.17);
    group.add(badgeMesh);

    const leftArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.62, 0.18),
      new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.35 })
    );
    leftArm.position.set(-0.4, 0.92, 0);

    const rightArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.62, 0.18),
      new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.35 })
    );
    rightArm.position.set(0.4, 0.92, 0);

    const leftLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.54, 0.22),
      new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.45 })
    );
    leftLeg.position.set(-0.15, 0.27, 0);

    const rightLeg = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.54, 0.22),
      new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.45 })
    );
    rightLeg.position.set(0.15, 0.27, 0);

    group.add(leftArm, rightArm, leftLeg, rightLeg);

    return {
      group,
      setPose: ({ t: curT, action = "idle", x = 0, y = 0, z = 0, rotY = 0, scale = 1 }) => {
        group.position.set(x, y, z);
        group.rotation.set(0, rotY, 0);
        group.scale.set(scale, scale, scale);

        leftArm.rotation.set(0, 0, 0);
        rightArm.rotation.set(0, 0, 0);
        leftLeg.rotation.set(0, 0, 0);
        rightLeg.rotation.set(0, 0, 0);
        head.rotation.set(0, 0, 0);
        torso.position.y = 0.88;

        if (action === "walk" || action === "run") {
          const speed = action === "run" ? 13 : 8.5;
          const swing = Math.sin(curT * speed) * (action === "run" ? 0.85 : 0.55);
          const bob = Math.abs(Math.cos(curT * speed)) * (action === "run" ? 0.14 : 0.08);
          torso.position.y = 0.88 + bob;
          leftLeg.rotation.x = swing;
          rightLeg.rotation.x = -swing;
          leftArm.rotation.x = -swing * 0.8;
          rightArm.rotation.x = swing * 0.8;
        } else if (action === "wave") {
          rightArm.rotation.z = -2.35 + Math.sin(curT * 10) * 0.35;
          leftArm.rotation.z = 0.15;
          head.rotation.z = Math.sin(curT * 4) * 0.08;
        } else if (action === "talk") {
          rightArm.rotation.x = -0.65 + Math.sin(curT * 6.5) * 0.35;
          leftArm.rotation.x = -0.35 + Math.cos(curT * 5.5) * 0.25;
          head.rotation.y = Math.sin(curT * 3.2) * 0.18;
        } else if (action === "jump") {
          const hop = Math.abs(Math.sin(curT * 5.2)) * 0.45;
          group.position.y = y + hop;
          leftArm.rotation.z = 0.7;
          rightArm.rotation.z = -0.7;
          leftLeg.rotation.x = -0.35;
          rightLeg.rotation.x = 0.35;
        } else {
          torso.position.y = 0.88 + Math.sin(curT * 2.5) * 0.03;
          leftArm.rotation.z = 0.08 + Math.sin(curT * 2.2) * 0.04;
          rightArm.rotation.z = -0.08 - Math.sin(curT * 2.2) * 0.04;
        }
      },
    };
  },
  addTree: (x = 0, y = 0, z = 0, scale = 1, canopyColor = "#2563EB") => {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.set(scale, scale, scale);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 0.7, 10),
      new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.6 })
    );
    trunk.position.y = 0.35;
    tree.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.35, metalness: 0.2 })
    );
    crown.position.y = 0.95;
    tree.add(crown);
    return tree;
  },
  addPhoneMockup: (x = 0, y = 0, z = 0, accentColor = "#3B82F6", label = "C2V") => {
    const phone = new THREE.Group();
    phone.position.set(x, y, z);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.42, 0.09),
      new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.25, metalness: 0.65 })
    );
    phone.add(body);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.26, 0.1),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.2,
        metalness: 0.2,
      })
    );
    screen.position.z = 0.008;
    phone.add(screen);

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.12, 0.11),
      new THREE.MeshBasicMaterial({ color: "#F8FAFC" })
    );
    bar.position.set(0, 0.22, 0.012);
    phone.add(bar);

    const subBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.07, 0.11),
      new THREE.MeshBasicMaterial({ color: "#DBEAFE" })
    );
    subBar.position.set(0, -0.02, 0.012);
    phone.add(subBar);

    void label;
    return phone;
  },
};

export type RuntimePropsMap = Record<string, unknown>;

export type CompiledFrameFn = (
  ctx: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  D: number,
  P: RuntimePropsMap,
  U: Studio2DHelpers
) => void;

export type Compiled3DFn = (params: {
  THREE: typeof THREE;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  t: number;
  W: number;
  H: number;
  D: number;
  P: RuntimePropsMap;
  U: Studio2DHelpers;
  U3: Studio3DHelpers;
}) => void;

export function compileUserComposition(code: string): {
  fn: CompiledFrameFn | null;
  error: string | null;
} {
  try {
    const fn = new Function("ctx", "t", "W", "H", "D", "P", "U", code) as CompiledFrameFn;
    return { fn, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Kesalahan sintaks JavaScript.";
    return { fn: null, error: message };
  }
}

export function compile3DComposition(code: string): {
  fn: Compiled3DFn | null;
  error: string | null;
} {
  try {
    const fn = new Function(
      "ctx3d",
      "with (ctx3d) { " + code + " }"
    ) as (ctx3d: {
      THREE: typeof THREE;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      renderer: THREE.WebGLRenderer;
      t: number;
      W: number;
      H: number;
      D: number;
      P: RuntimePropsMap;
      U: Studio2DHelpers;
      U3: Studio3DHelpers;
    }) => void;
    return { fn, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Kesalahan sintaks JavaScript 3D.";
    return { fn: null, error: message };
  }
}

export interface ThreeStageRuntime {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  dispose: () => void;
}

export function createThreeStage(width: number, height: number): ThreeStageRuntime | null {
  if (typeof document === "undefined") return null;
  try {
    const glCanvas = document.createElement("canvas");
    glCanvas.width = width;
    glCanvas.height = height;

    const renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.setClearColor("#111214", 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#111214");

    const camera = new THREE.PerspectiveCamera(45, width / Math.max(1, height), 0.1, 100);
    camera.position.set(0, 1.4, 5.5);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight("#dbeafe", 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.35);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#3b82f6", 0.8);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    return {
      renderer,
      scene,
      camera,
      dispose: () => {
        renderer.dispose();
      },
    };
  } catch {
    return null;
  }
}

export function clearDynamicThreeObjects(scene: THREE.Scene) {
  const keepLights = scene.children.filter((obj) => obj instanceof THREE.Light);
  for (const child of [...scene.children]) {
    if (!(child instanceof THREE.Light)) {
      scene.remove(child);
    }
  }
  scene.children.length = 0;
  for (const l of keepLights) {
    scene.add(l);
  }
  scene.background = new THREE.Color("#111214");
}

export function drawMandatoryWatermark(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number
) {
  ctx.save();
  const fontSize = Math.max(12, Math.round(Math.min(W, H) * 0.025));
  const bottomMargin = Math.max(18, Math.round(H * 0.028));

  ctx.font = `500 ${fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";

  const metrics = ctx.measureText(PERMANENT_WATERMARK_TEXT);
  const padX = Math.round(fontSize * 0.75);
  const padY = Math.round(fontSize * 0.35);
  const pillW = metrics.width + padX * 2;
  const pillH = fontSize + padY * 2;
  const pillX = (W - pillW) / 2;
  const pillY = H - bottomMargin - pillH + padY;

  ctx.fillStyle = "rgba(11, 13, 17, 0.62)";
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, Math.round(pillH / 2));
  ctx.fill();

  ctx.fillStyle = "rgba(243, 244, 246, 0.88)";
  ctx.fillText(PERMANENT_WATERMARK_TEXT, W / 2, H - bottomMargin);
  ctx.restore();
}

export function drawActiveCaption(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  captions: CaptionItem[]
) {
  const active = captions.find((c) => t >= c.start && t <= c.end);
  if (!active || !active.text.trim()) return;

  ctx.save();
  const fontSize = Math.max(15, Math.round(Math.min(W, H) * 0.032));
  ctx.font = `500 ${fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxTextW = W * 0.8;
  const words = active.text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxTextW) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  const lineH = Math.round(fontSize * 1.35);
  const boxH = lines.length * lineH + fontSize * 0.9;
  const boxW = Math.min(
    W * 0.88,
    Math.max(...lines.map((l) => ctx.measureText(l).width)) + fontSize * 1.4
  );
  const boxX = (W - boxW) / 2;
  const boxY = H * 0.78 - boxH / 2;

  ctx.fillStyle = "rgba(15, 17, 21, 0.78)";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();

  ctx.fillStyle = "#F9FAFB";
  lines.forEach((line, idx) => {
    const y = boxY + fontSize * 0.45 + lineH * (idx + 0.5);
    ctx.fillText(line, W / 2, y);
  });
  ctx.restore();
}

export function drawSafeZoneGuide(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  ratio: AspectRatio
) {
  ctx.save();
  ctx.strokeStyle = "rgba(59, 130, 246, 0.55)";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2;

  if (ratio === "9:16") {
    const topSafe = H * 0.11;
    const bottomSafe = H * 0.76;
    const rightSafe = W * 0.84;
    ctx.strokeRect(W * 0.06, topSafe, rightSafe - W * 0.06, bottomSafe - topSafe);
  } else {
    ctx.strokeRect(W * 0.06, H * 0.08, W * 0.88, H * 0.84);
  }
  ctx.restore();
}

export function renderFrameToCanvas(params: {
  ctx: CanvasRenderingContext2D;
  fn: CompiledFrameFn | null;
  fn3d?: Compiled3DFn | null;
  threeStage?: ThreeStageRuntime | null;
  mode?: "2d" | "3d";
  t: number;
  W: number;
  H: number;
  D: number;
  P: RuntimePropsMap;
  captions: CaptionItem[];
  ratio: AspectRatio;
  showSafeZone: boolean;
  runtimeError: string | null;
}): string | null {
  const {
    ctx,
    fn,
    fn3d,
    threeStage,
    mode = "2d",
    t,
    W,
    H,
    D,
    P,
    captions,
    ratio,
    showSafeZone,
    runtimeError,
  } = params;

  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#0F1115";
  ctx.fillRect(0, 0, W, H);

  let errorMsg = runtimeError;

  if (!errorMsg) {
    if (mode === "3d") {
      if (!threeStage) {
        errorMsg = "WebGL 3D tidak didukung pada perangkat ini.";
      } else if (fn3d) {
        try {
          if (
            threeStage.renderer.domElement.width !== W ||
            threeStage.renderer.domElement.height !== H
          ) {
            threeStage.renderer.setSize(W, H, false);
            threeStage.camera.aspect = W / Math.max(1, H);
            threeStage.camera.updateProjectionMatrix();
          }
          clearDynamicThreeObjects(threeStage.scene);
          fn3d({
            THREE,
            scene: threeStage.scene,
            camera: threeStage.camera,
            renderer: threeStage.renderer,
            t,
            W,
            H,
            D,
            P,
            U: STUDIO_2D_HELPERS,
            U3: STUDIO_3D_HELPERS,
          });
          threeStage.renderer.render(threeStage.scene, threeStage.camera);
          ctx.drawImage(threeStage.renderer.domElement, 0, 0, W, H);
        } catch (err) {
          errorMsg = err instanceof Error ? err.message : "Runtime error pada kode 3D.";
        }
      }
    } else if (fn) {
      try {
        fn(ctx, t, W, H, D, P, STUDIO_2D_HELPERS);
      } catch (err) {
        errorMsg = err instanceof Error ? err.message : "Runtime error pada kode JavaScript.";
      }
    }
  }

  if (errorMsg) {
    ctx.save();
    ctx.fillStyle = "#17181B";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#EF4444";
    ctx.font = `500 ${Math.max(14, Math.round(W * 0.026))}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(errorMsg.slice(0, 64), W / 2, H / 2);
    ctx.restore();
  }

  drawActiveCaption(ctx, W, H, t, captions);

  if (showSafeZone) {
    drawSafeZoneGuide(ctx, W, H, ratio);
  }

  drawMandatoryWatermark(ctx, W, H);

  return errorMsg;
}

export const EXTRA_MODE_PRESETS: CompositionTemplate[] = [
  {
    id: "clay-motion-viral",
    name: "Clay Motion Viral (30s)",
    category: "Clay",
    description: "Gaya karakter dan motion bertekstur dengan transisi alur 30 detik yang pas untuk konten pendek.",
    mode: "2d",
    code: `/* captions
[
  {"start":0.2,"end":6.0,"text":"Gaya Clay & Motion di C2v KeJaa — gerak memantul halus dengan pencahayaan lembut."},
  {"start":6.1,"end":12.0,"text":"Tiap bagian punya waktu yang jelas agar penonton fokus dari awal sampai akhir."},
  {"start":12.1,"end":18.0,"text":"Puncak momen muncul di tengah durasi lalu kembali tenang dan stabil."},
  {"start":18.1,"end":30.0,"text":"Cocok untuk konten edukasi dan cerita singkat langsung dari kode."}
]
*/

const brand = String(P.brandName || "C2v KeJaa");
const accent = String(P.accent || "#3B82F6");
const nowT = Math.max(0, Math.min(D > 0 ? D : 30, t));
const minSide = Math.min(W, H);

const bg = ctx.createLinearGradient(0, 0, 0, H);
bg.addColorStop(0, "#141923");
bg.addColorStop(0.55, "#1E293B");
bg.addColorStop(1, "#0F172A");
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);

const floorY = H * 0.63;
const floorGrad = ctx.createLinearGradient(0, floorY - 24, 0, H);
floorGrad.addColorStop(0, "rgba(59, 130, 246, 0.24)");
floorGrad.addColorStop(1, "rgba(15, 23, 42, 0.96)");
ctx.fillStyle = floorGrad;
ctx.fillRect(0, floorY, W, H - floorY);

const isBoom = nowT >= 12.0 && nowT <= 14.0;
const boomP = isBoom ? U.clamp((nowT - 12.0) / 2.0) : 0;

if (isBoom) {
  const ringR = minSide * (0.08 + boomP * 0.34);
  ctx.save();
  ctx.strokeStyle = \`rgba(147, 197, 253, \${(1 - boomP) * 0.7})\`;
  ctx.lineWidth = Math.max(3, (1 - boomP) * 10);
  ctx.beginPath();
  ctx.arc(W * 0.5, floorY - 8, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

const hop = Math.abs(Math.sin(nowT * 3.6));
const lift = hop * 24 + (isBoom ? Math.sin(boomP * Math.PI) * 24 : 0);
const sq = 1 + (1 - hop) * 0.14;
const cx = W * 0.5 + Math.sin(nowT * 1.1) * (W * 0.1);
const cy = floorY - 6 - lift;
const r = Math.max(56, minSide * 0.11);

ctx.save();
ctx.translate(cx, cy);
ctx.scale(sq, 2 - sq);

const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r * 0.75);
g.addColorStop(0, "#93C5FD");
g.addColorStop(0.55, accent);
g.addColorStop(1, "#1D4ED8");
ctx.fillStyle = g;
ctx.beginPath();
ctx.roundRect(-r * 0.58, -r * 0.5, r * 1.16, r * 0.96, r * 0.44);
ctx.fill();

const blink = nowT % 2.8 > 2.66;
const eyeH = blink ? 2 : r * 0.14;
ctx.fillStyle = "#F9FAFB";
ctx.beginPath();
ctx.roundRect(-r * 0.26, -r * 0.08, r * 0.12, eyeH, eyeH / 2);
ctx.roundRect(r * 0.14, -r * 0.08, r * 0.12, eyeH, eyeH / 2);
ctx.fill();
ctx.restore();

ctx.fillStyle = "#F9FAFB";
ctx.font = \`600 \${Math.max(26, Math.round(minSide * 0.06))}px sans-serif\`;
ctx.textAlign = "center";
ctx.fillText(brand, W * 0.5, H * 0.15 + Math.sin(nowT * 2.2) * 5);
U.badge(ctx, W * 0.5, H * 0.21, "CLAY MOTION · GRATIS", "#1E293B", "#93C5FD");
`,
  },
  {
    id: "pixel-retro-studio",
    name: "Pixel Art Studio (8-Bit Grid)",
    category: "Pixel",
    description: "Gaya blok piksel tegas ala retro 8-bit dengan karakter piksel berjalan dan efek ledakan blok.",
    mode: "2d",
    code: `/* captions
[
  {"start":0.2,"end":6.0,"text":"Mode Pixel Art di C2v KeJaa, disusun dengan blok piksel tegas tanpa blur."},
  {"start":6.1,"end":12.0,"text":"Ganti scene per bagian dengan ritme yang pas untuk konten edukasi dan promo."},
  {"start":12.1,"end":18.0,"text":"Ledakan piksel muncul saat momen penting dan selaras dengan efek suara."},
  {"start":18.1,"end":30.0,"text":"Gratis digunakan langsung di browser dengan sinkronisasi voice."}
]
*/

const ps = 8;
const snap = (v) => Math.floor(v / ps) * ps;
const nowT = Math.max(0, t);

ctx.fillStyle = "#111214";
ctx.fillRect(0, 0, W, H);

ctx.fillStyle = "rgba(59, 130, 246, 0.07)";
for (let gx = 0; gx < W; gx += ps * 4) {
  for (let gy = 0; gy < H; gy += ps * 4) {
    ctx.fillRect(gx, gy, 2, 2);
  }
}

const groundY = snap(H * 0.64);
ctx.fillStyle = "#1E293B";
ctx.fillRect(0, groundY, W, H - groundY);
ctx.fillStyle = "#3B82F6";
ctx.fillRect(0, groundY, W, ps);

const px = snap(W * 0.5 + Math.sin(nowT * 1.4) * (W * 0.14) - ps * 4);
const stepFrame = Math.floor(nowT * 6) % 2;
const py = snap(groundY - ps * 9 - (stepFrame === 1 ? ps : 0));

ctx.fillStyle = "#3B82F6";
ctx.fillRect(px + ps, py, ps * 6, ps * 5);
ctx.fillStyle = "#F9FAFB";
ctx.fillRect(px + ps * 2, py + ps * 2, ps, ps);
ctx.fillRect(px + ps * 5, py + ps * 2, ps, ps);

ctx.fillStyle = "#2563EB";
ctx.fillRect(px + ps * 2, py + ps * 5, ps * 4, ps * 2);
ctx.fillRect(px + (stepFrame === 0 ? ps * 2 : ps * 3), py + ps * 7, ps, ps * 2);
ctx.fillRect(px + (stepFrame === 0 ? ps * 5 : ps * 4), py + ps * 7, ps, ps * 2);

if (nowT >= 11.8 && nowT <= 14.5) {
  const bp = U.clamp((nowT - 11.8) / 2.7);
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14;
    const dist = bp * Math.min(W, H) * 0.25;
    const bx = snap(W * 0.5 + Math.cos(ang) * dist);
    const by = snap(H * 0.45 + Math.sin(ang) * dist);
    ctx.fillStyle = i % 2 === 0 ? "#3B82F6" : "#93C5FD";
    ctx.fillRect(bx, by, ps, ps);
  }
}

ctx.fillStyle = "#F9FAFB";
ctx.font = "600 22px monospace";
ctx.textAlign = "center";
ctx.fillText("PIXEL STUDIO 3D/2D", W * 0.5, snap(H * 0.22));
`,
  },
  {
    id: "threejs-3d-orbit",
    name: "3D Scene (Three.js Geometri & Kamera)",
    category: "3D",
    description: "Mode 3D sungguhan memakai Three.js: objek 3D berputar, orbit kamera, dan pencahayaan.",
    mode: "3d",
    code: `/* config
{"mode":"3d"}
*/

/* captions
[
  {"start":0.2,"end":7.5,"text":"Mode 3D aktif di C2v KeJaa menggunakan Three.js langsung di browser."},
  {"start":7.6,"end":16.0,"text":"Atur posisi kamera, rotasi objek, dan pencahayaan berbasis waktu t."},
  {"start":16.1,"end":30.0,"text":"Beri peringatan resolusi sebelum render agar perangkat tetap nyaman."}
]
*/

U3.setBg(scene, { type: "grid", bg: "#0F172A", line: "rgba(147,197,253,0.16)", accent: "#3B82F6" });

const floor = new THREE.Mesh(
  new THREE.BoxGeometry(5.5, 0.22, 5.5),
  U3.mat({ pattern: "grid", bg: "#1E293B", fg: "rgba(147,197,253,0.25)", accent: "#3B82F6", repeatX: 3, repeatY: 3 })
);
floor.position.y = -1.25;
scene.add(floor);

const coreGeo = new THREE.TorusKnotGeometry(0.95, 0.28, 84, 18);
const coreMat = U3.mat({ pattern: "dots", bg: "#2563EB", fg: "rgba(255,255,255,0.25)", accent: "#93C5FD", roughness: 0.28, metalness: 0.45 });
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
coreMesh.rotation.x = t * 0.7;
coreMesh.rotation.y = t * 1.1;
coreMesh.position.y = 0.2 + Math.sin(t * 2.2) * 0.18;
scene.add(coreMesh);

const ringGeo = new THREE.TorusGeometry(1.85, 0.03, 16, 72);
const ringMat = new THREE.MeshBasicMaterial({ color: "#93C5FD" });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
ringMesh.rotation.x = Math.PI * 0.35 + Math.sin(t * 0.8) * 0.15;
ringMesh.rotation.y = t * 0.4;
scene.add(ringMesh);

camera.position.x = Math.sin(t * 0.65) * 4.6;
camera.position.y = 1.45 + Math.cos(t * 0.5) * 0.5;
camera.position.z = Math.cos(t * 0.65) * 4.6;
camera.lookAt(0, -0.1, 0);
`,
  },
];
