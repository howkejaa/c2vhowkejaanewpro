import { AspectRatio, CaptionItem, ResolutionOption } from "./types";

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

  // Pastikan genap untuk kompatibilitas encoder video
  if (width % 2 !== 0) width += 1;
  if (height % 2 !== 0) height += 1;

  return { width, height };
}
