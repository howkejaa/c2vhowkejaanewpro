import {
  CaptionItem,
  ParsedComposition,
  PropSchemaItem,
  RenderConfigBlock,
  SoundEvent,
} from "./types";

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

  const propsSchema = Array.isArray(propsRes.data) ? propsRes.data : [];
  const configBlock =
    configRes.data && typeof configRes.data === "object" && !Array.isArray(configRes.data)
      ? configRes.data
      : {};
  const timelineEvents = Array.isArray(timelineRes.data) ? timelineRes.data : [];
  const captions = Array.isArray(captionsRes.data) ? captionsRes.data : [];

  return {
    propsSchema,
    configBlock,
    timelineEvents,
    captions,
    parseWarnings: warnings,
  };
}

export function buildDefaultPropValues(schema: PropSchemaItem[]): Record<string, string | number | boolean> {
  const values: Record<string, string | number | boolean> = {};
  for (const item of schema) {
    values[item.key] = item.value;
  }
  return values;
}
