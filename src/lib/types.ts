export type AspectRatio = "9:16" | "16:9" | "1:1" | "4:5";
export type ResolutionOption = 480 | 720 | 1080;
export type FpsOption = 24 | 30 | 60;
export type EngineMode = "2d" | "3d";

export interface PropSchemaItem {
  key: string;
  label: string;
  type: "text" | "color" | "range" | "number" | "checkbox" | "image";
  value: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
}

export interface RenderConfigBlock {
  rasio?: AspectRatio;
  resolusi?: ResolutionOption;
  fps?: FpsOption;
  volVoice?: number;
  volEfek?: number;
  watermark?: boolean;
  mode?: EngineMode;
}

export interface SoundEvent {
  t: number;
  n: string;
  v?: number;
}

export interface CaptionItem {
  start: number;
  end: number;
  text: string;
}

export interface ParsedComposition {
  propsSchema: PropSchemaItem[];
  configBlock: RenderConfigBlock;
  timelineEvents: SoundEvent[];
  captions: CaptionItem[];
  parseWarnings: string[];
  detectedMode?: EngineMode;
}

export interface CompositionTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  mode: EngineMode;
  code: string;
}

export interface SavedDraft {
  id: string;
  name: string;
  updatedAt: string;
  code: string;
  ratio: AspectRatio;
  resolution: ResolutionOption;
  fps: FpsOption;
  mode?: EngineMode;
}
