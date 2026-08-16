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
});

const Input = z.object({
  subject: z.string().max(160).optional(),
  beats: z.array(BeatSchema).min(1).max(10),
  max: z.number().int().min(1).max(8).optional(),
  excludeKeys: z.array(z.string().min(1).max(300)).max(80).optional(),
});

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
    const queries = [...new Set(data.beats.map((beat) => beat.query.trim().toLowerCase()))];
    const pools = new Map<string, ArchiveImage[]>();

    const retrieved: Array<{ query: string; images: ArchiveImage[] }> = [];
    for (const [index, query] of queries.entries()) {
      retrieved.push({ query, images: await searchCommons(query, 24) });
      if (index < queries.length - 1) await new Promise((resolve) => setTimeout(resolve, 280));
    }
    for (const { query, images } of retrieved) pools.set(query, images);
    console.info("[HistoryVerse visual archive] retrieved", retrieved.map(({ query, images }) => ({ query, count: images.length })));

    const now = Date.now();
    const memory = buildMemory((data.excludeKeys ?? []).map((image_key, index) => ({
      image_key,
      subject: null,
      category: null,
      created_at: new Date(now - index).toISOString(),
    })));

    const beats: VisualBeat[] = data.beats.map((beat) => ({ ...beat, query: beat.query.trim().toLowerCase() }));
    const selected = curate(beats, pools, {
      subject: data.subject,
      memory,
      max: data.max ?? Math.min(5, Math.max(3, beats.length)),
    });
    console.info("[HistoryVerse visual archive] selected", selected.map((image) => image.title));
    return selected;
  });
