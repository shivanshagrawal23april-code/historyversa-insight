import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { curate, type ArchiveImage, type CuratedImage, type VisualBeat } from "@/lib/image-curator";
import { buildMemory } from "@/lib/image-memory";

const BeatSchema = z.object({
  concept: z.string().min(2).max(120),
  category: z.string().max(40).default("scene"),
  era: z.string().max(80).optional(),
  query: z.string().min(2).max(160),
  role: z.string().max(40).default("context"),
  caption: z.string().max(300).optional(),
  plateTitle: z.string().max(120).optional(),
  takeaway: z.string().max(300).optional(),
  dateLabel: z.string().max(80).optional(),
});

const Input = z.object({
  subject: z.string().max(160).optional(),
  beats: z.array(BeatSchema).min(1).max(10),
  max: z.number().int().min(1).max(8).optional(),
  excludeKeys: z.array(z.string().min(1).max(300)).max(2500).optional(),
});

function compactQuery(value: string) {
  const noise = new Set([
    "how", "why", "what", "when", "where", "who", "did", "does", "do", "was", "were",
    "is", "are", "become", "became", "powerful", "important", "history", "historical",
    "the", "a", "an", "of", "for", "with", "and", "from", "to", "in", "on", "at",
    "vs", "versus", "comparison", "compare", "or",
  ]);
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !noise.has(word))
    .slice(0, 5)
    .join(" ");
}

function collectionTerm(category: string) {
  const value = category.toLowerCase();
  if (/(map|route|geograph)/.test(value)) return "historical map";
  if (/(document|manuscript|archive|text)/.test(value)) return "manuscript";
  if (/(artifact|object|coin|material)/.test(value)) return "museum artifact";
  if (/(portrait|person|figure)/.test(value)) return "portrait painting";
  if (/(architecture|site|place|ruin)/.test(value)) return "historical architecture";
  return "historical painting";
}

/** A model's beautiful but verbose prompt is not necessarily a good archive
 * query. Search each visual beat with an exact phrase plus a short collection
 * vocabulary variant; pool the results under the original beat for curation. */
function searchPlan(beat: VisualBeat, subject?: string) {
  const term = collectionTerm(beat.category);
  return [...new Set([
    beat.query.trim().toLowerCase(),
    `${compactQuery(beat.concept)} ${term}`.trim().toLowerCase(),
    `${compactQuery(subject ?? "")} ${term}`.trim().toLowerCase(),
  ].filter((query) => query.split(" ").length >= 2))].slice(0, 3);
}

/**
 * Public visual-research endpoint. It deliberately has no sign-in dependency:
 * HistoryVerse's public Explorer must always be able to source its own plates.
 * `excludeKeys` is browser-session memory, so a visual cannot be reused in the
 * reader's next inquiry.
 */
export const curateVisuals = createServerFn({ method: "POST" })
  .validator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<CuratedImage[]> => {
    const { searchCommons } = await import("@/lib/archive-images.server");
    const beats: VisualBeat[] = data.beats.map((beat) => ({ ...beat, query: beat.query.trim().toLowerCase() }));
    const pools = new Map(beats.map((beat) => [beat.query, [] as ArchiveImage[]]));
    const targetsByQuery = new Map<string, string[]>();

    for (const beat of beats) {
      for (const query of searchPlan(beat, data.subject)) {
        targetsByQuery.set(query, [...new Set([...(targetsByQuery.get(query) ?? []), beat.query])]);
      }
    }

    const retrieved: Array<{ query: string; images: ArchiveImage[] }> = [];
    for (const [index, query] of [...targetsByQuery.keys()].entries()) {
      retrieved.push({ query, images: await searchCommons(query, 30) });
      if (index < targetsByQuery.size - 1) await new Promise((resolve) => setTimeout(resolve, 240));
    }
    for (const { query, images } of retrieved) {
      for (const target of targetsByQuery.get(query) ?? []) {
        pools.set(target, [...(pools.get(target) ?? []), ...images]);
      }
    }
    console.info("[HistoryVerse visual archive] retrieved", retrieved.map(({ query, images }) => ({ query, count: images.length })));

    const now = Date.now();
    const memory = buildMemory((data.excludeKeys ?? []).map((image_key, index) => ({
      image_key,
      subject: null,
      category: null,
      created_at: new Date(now - index).toISOString(),
    })));

    const selected = curate(beats, pools, {
      subject: data.subject,
      memory,
      max: data.max ?? Math.min(5, Math.max(3, beats.length)),
    });
    console.info("[HistoryVerse visual archive] selected", selected.map((image) => image.title));
    return selected;
  });
