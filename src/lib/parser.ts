import {
  CaptionItem,
  EngineMode,
  ParsedComposition,
  PropSchemaItem,
  RenderConfigBlock,
  SoundEvent,
} from "./types";

const ALLOWED_PROP_TYPES = new Set([
  "text",
  "color",
  "range",
  "number",
  "checkbox",
  "image",
]);

function extractBlock<T>(code: string, tag: string): { data: T | null; error: string | null } {
  const regex = new RegExp(`/\\*\\s*${tag}\\s+([\\s\\S]*?)\\s*\\*/`);
  const match = code.match(regex);
  if (!match) return { data: null, error: null };

  try {
    const parsed = JSON.parse(match[1]) as T;
    return { data: parsed, error: null };
  } catch {
    return { data: null, error: `Blok /* ${tag} ... */ bukan JSON valid.` };
  }
}

export function parseCompositionBlocks(code: string): ParsedComposition {
  const warnings: string[] = [];

  const propsRes = extractBlock<PropSchemaItem[]>(code, "props");
  if (propsRes.error) warnings.push(propsRes.error);

  const configRes = extractBlock<RenderConfigBlock>(code, "config");
  if (configRes.error) warnings.push(configRes.error);

  const timelineRes = extractBlock<SoundEvent[]>(code, "timeline");
  if (timelineRes.error) warnings.push(timelineRes.error);

  const captionsRes = extractBlock<CaptionItem[]>(code, "captions");
  if (captionsRes.error) warnings.push(captionsRes.error);

  const rawProps = Array.isArray(propsRes.data) ? propsRes.data : [];
  const propsSchema: PropSchemaItem[] = rawProps
    .filter((item) => item && typeof item.key === "string" && item.key.trim().length > 0)
    .map((item) => {
      const safeType = ALLOWED_PROP_TYPES.has(item.type) ? item.type : "text";
      const fallbackValue =
        item.value !== undefined
          ? item.value
          : safeType === "checkbox"
          ? false
          : safeType === "range" || safeType === "number"
          ? 0
          : "";

      return {
        ...item,
        type: safeType,
        label: item.label || item.key,
        value: fallbackValue,
      };
    });

  const configBlock: RenderConfigBlock =
    configRes.data && typeof configRes.data === "object" && !Array.isArray(configRes.data)
      ? configRes.data
      : {};

  const timelineEvents = Array.isArray(timelineRes.data) ? timelineRes.data : [];
  const captions = Array.isArray(captionsRes.data) ? captionsRes.data : [];
  const detectedMode: EngineMode | undefined =
    configBlock.mode === "2d" || configBlock.mode === "3d" ? configBlock.mode : undefined;

  return {
    propsSchema,
    configBlock,
    timelineEvents,
    captions,
    parseWarnings: warnings,
    detectedMode,
  };
}

export function buildDefaultPropValues(
  schema: PropSchemaItem[]
): Record<string, string | number | boolean> {
  const values: Record<string, string | number | boolean> = {};
  for (const item of schema) {
    values[item.key] = item.value;
  }
  return values;
}
