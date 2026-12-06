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

export interface Studio2DHelpers {
  clamp: (v: number, min?: number, max?: number) => number;
  lerp: (a: number, b: number, u: number) => number;
  easeInOut: (v: number) => number;
  easeOut: (v: number) => number;
  spring: (elapsed: number, freq?: number, damping?: number) => number;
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
  spring: (elapsed, freq = 13, damping = 5.2) => {
    if (elapsed <= 0) return 0;
    const x = Math.max(0, Math.min(1, elapsed * 2.1));
    return 1 - Math.exp(-damping * x) * Math.cos(freq * x);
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

export type CompiledFrameFn = (
  ctx: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  D: number,
  P: Record<string, string | number | boolean>,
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
  P: Record<string, string | number | boolean>;
  U: Studio2DHelpers;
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
      P: Record<string, string | number | boolean>;
      U: Studio2DHelpers;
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

    const ambient = new THREE.AmbientLight("#dbeafe", 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffffff", 1.3);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#3b82f6", 0.7);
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
  P: Record<string, string | number | boolean>;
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
    id: "clay-promo-30s",
    name: "Clay Motion (Gratis Promo)",
    category: "Clay",
    description: "Karakter clay kenyal dengan squash & stretch, lantai lengkung, dan shockwave ledakan.",
    mode: "2d",
    code: `/* props
[
  {"key":"brandName","label":"Nama Tools","type":"text","value":"C2v KeJaa"},
  {"key":"accent","label":"Warna Clay","type":"color","value":"#3B82F6"}
]
*/

/* captions
[
  {"start":0.2,"end":6.0,"text":"Kenalan sama C2v KeJaa, studio bikin video motion graphic langsung dari kode JavaScript."},
  {"start":6.1,"end":12.0,"text":"Ganti scene otomatis dengan transisi halus dan timing visual yang presisi."},
  {"start":12.1,"end":18.0,"text":"Ada efek suara otomatis dari kode dan scene, plus ledakan visual yang selaras."},
  {"start":18.1,"end":24.0,"text":"Sinkronkan dengan voice kamu dan render langsung di perangkat sendiri."},
  {"start":24.1,"end":30.0,"text":"100% gratis dipakai. Tulis kodenya dan jadikan video sekarang."}
]
*/

const brand = String(P.brandName || "C2v KeJaa");
const accent = String(P.accent || "#3B82F6");
const nowT = Math.max(0, Math.min(D > 0 ? D : 30, t));
const minSide = Math.min(W, H);

const bg = ctx.createLinearGradient(0, 0, 0, H);
bg.addColorStop(0, "#12151C");
bg.addColorStop(1, "#0E1015");
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);

const floorY = H * 0.63;
ctx.fillStyle = "#1E2430";
ctx.beginPath();
ctx.moveTo(-20, H + 20);
ctx.lineTo(-20, floorY);
ctx.quadraticCurveTo(W * 0.5, floorY - 24 + Math.sin(nowT * 1.4) * 7, W + 20, floorY);
ctx.lineTo(W + 20, H + 20);
ctx.closePath();
ctx.fill();

const isBoom = nowT >= 12.0 && nowT <= 14.0;
const boomP = isBoom ? U.clamp((nowT - 12.0) / 2.0) : 0;
if (isBoom) {
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 1 - boomP;
  ctx.lineWidth = 4 * (1 - boomP) + 1;
  ctx.beginPath();
  ctx.arc(W * 0.5, floorY - 50, U.lerp(16, minSide * 0.36, U.easeOut(boomP)), 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

const hop = Math.abs(Math.sin(nowT * 3.6));
const lift = hop * 24 + (isBoom ? Math.sin(boomP * Math.PI) * 24 : 0);
const sq = 1 + (1 - hop) * 0.14;
const cx = W * 0.5 + Math.sin(nowT * 1.1) * (W * 0.1);
const cy = floorY - 6 - lift;
const r = Math.max(56, minSide * 0.11);

ctx.save();
ctx.translate(cx, cy);
ctx.scale(sq, 1 / sq);

const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r * 0.75);
g.addColorStop(0, "#93C5FD");
g.addColorStop(0.55, accent);
g.addColorStop(1, "#172554");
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

const coreGeo = new THREE.TorusKnotGeometry(1.05, 0.32, 96, 20);
const coreMat = new THREE.MeshStandardMaterial({
  color: "#3B82F6",
  roughness: 0.28,
  metalness: 0.45,
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
coreMesh.rotation.x = t * 0.7;
coreMesh.rotation.y = t * 1.1;
coreMesh.position.y = 0.2 + Math.sin(t * 2.2) * 0.18;
scene.add(coreMesh);

const ringGeo = new THREE.TorusGeometry(2.05, 0.03, 16, 80);
const ringMat = new THREE.MeshBasicMaterial({ color: "#93C5FD" });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
ringMesh.rotation.x = Math.PI * 0.35 + Math.sin(t * 0.8) * 0.15;
ringMesh.rotation.y = t * 0.4;
scene.add(ringMesh);

camera.position.x = Math.sin(t * 0.65) * 4.2;
camera.position.y = 1.2 + Math.cos(t * 0.5) * 0.7;
camera.position.z = Math.cos(t * 0.65) * 4.2;
camera.lookAt(0, 0.1, 0);
`,
  },
];
