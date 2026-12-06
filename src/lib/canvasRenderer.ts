import { AspectRatio, CaptionItem, ResolutionOption } from "./types";

export const PERMANENT_WATERMARK_TEXT = "Create By MuridC2V KeJaa";

export function getCanvasDimensions(
  ratio: AspectRatio,
  longestSide: ResolutionOption
): { width: number; height: number } {
  let width = longestSide;
  let height = longestSide;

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

  // Pastikan genap untuk kompatibilitas encoder video
  if (width % 2 !== 0) width += 1;
  if (height % 2 !== 0) height += 1;

  return { width, height };
}

export type CompiledFrameFn = (
  ctx: CanvasRenderingContext2D,
  t: number,
  W: number,
  H: number,
  D: number,
  P: Record<string, string | number | boolean>
) => void;

export function compileUserComposition(code: string): {
  fn: CompiledFrameFn | null;
  error: string | null;
} {
  try {
    const fn = new Function("ctx", "t", "W", "H", "D", "P", code) as CompiledFrameFn;
    return { fn, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Kesalahan sintaks JavaScript.";
    return { fn: null, error: message };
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
    // Area aman TikTok/Reels/Shorts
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
  const { ctx, fn, t, W, H, D, P, captions, ratio, showSafeZone, runtimeError } = params;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#0F1115";
  ctx.fillRect(0, 0, W, H);

  let errorMsg = runtimeError;

  if (fn && !errorMsg) {
    try {
      fn(ctx, t, W, H, D, P);
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : "Runtime error pada kode JavaScript.";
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

  // Watermark wajib di tengah bawah pada setiap frame & hasil render
  drawMandatoryWatermark(ctx, W, H);

  return errorMsg;
}
