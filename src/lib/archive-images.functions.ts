import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { curate, type ArchiveImage, type CuratedImage, type VisualBeat } from "@/lib/image-curator";
import { buildMemory, type ShownImage } from "@/lib/image-memory";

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
});

const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14;

/**
 * Retrieve and curate authentic archival imagery for one answer's visual beats.
 * Results are cached per search phrase; recently shown images are avoided.
 */
export const curateVisuals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data, context }): Promise<CuratedImage[]> => {
    const { supabase, userId } = context;
    const { searchCommons } = await import("@/lib/archive-images.server");
    // The cache is optional. The visual exhibit must still work if this\n    // deployment deliberately has no service-role key.\n    const hasCacheAdmin = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

    const queries = [...new Set(data.beats.map((b) => b.query.trim().toLowerCase()))];

    // ---- cache read
    let cached: Array<{ cache_key: string; results: unknown; created_at: string }> = [];\n    if (hasCacheAdmin) {\n      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");\n      const response = await supabaseAdmin\n        .from("image_search_cache")\n        .select("cache_key, results, created_at")\n        .in("cache_key", queries);\n      if (response.error) console.error("[archive-cache] read failed", response.error);\n      cached = response.data ?? [];\n    }

    const pools = new Map<string, ArchiveImage[]>();
    const fresh = new Set<string>();
    for (const row of cached ?? []) {
      if (Date.now() - new Date(row.created_at).getTime() > CACHE_TTL_MS) continue;
      pools.set(row.cache_key, (row.results as unknown as ArchiveImage[]) ?? []);
      fresh.add(row.cache_key);
    }

    // ---- retrieve what is missing, in parallel
    const missing = queries.filter((q) => !fresh.has(q));
    const retrieved = await Promise.all(
      missing.map(async (q) => ({ q, images: await searchCommons(q, 16) })),
    );
    for (const { q, images } of retrieved) pools.set(q, images);

    if (retrieved.length && hasCacheAdmin) {\n      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");\n      const { error } = await supabaseAdmin\n        .from("image_search_cache")\n        .upsert(\n          retrieved.map(({ q, images }) => ({ cache_key: q, results: images as never, created_at: new Date().toISOString() })),\n          { onConflict: "cache_key" },\n        );\n      if (error) console.error("[archive-cache] write failed", error);\n    }

    // ---- what has this reader seen recently?
    const { data: seen } = await supabase
      .from("shown_images")
      .select("image_key, subject, category, created_at")
      .order("created_at", { ascending: false })
      .limit(160);

    const memory = buildMemory((seen ?? []) as ShownImage[]);

    const beats: VisualBeat[] = data.beats.map((b) => ({ ...b, query: b.query.trim().toLowerCase() }));
    const chosen = curate(beats, pools, {
      subject: data.subject,
      memory,
      max: data.max ?? Math.min(8, Math.max(2, beats.length)),
    });

    // ---- remember what we are about to show
    if (chosen.length) {
      await supabase.from("shown_images").insert(
        chosen.map((c) => ({
          user_id: userId,
          image_key: c.key,
          subject: data.subject ?? null,
          category: c.category,
          era: null,
        })),
      );
    }

    return chosen;
  });
