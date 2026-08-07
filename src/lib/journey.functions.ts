import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type JourneyEntry = {
  name: string;
  kind: string;
  count: number;
  last: string;
  question?: string | null;
};

export type Journey = {
  entries: JourneyEntry[];
  byKind: Record<string, number>;
  total: number;
};

/** The persistent exploration layer — everything this reader has discovered. */
export const getJourney = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Journey> => {
    const { data, error } = await context.supabase
      .from("usage_events")
      .select("ref_id, meta, created_at")
      .eq("kind", "discovery")
      .order("created_at", { ascending: false })
      .limit(600);
    if (error) throw error;

    const map = new Map<string, JourneyEntry>();
    for (const row of data ?? []) {
      const name = (row.ref_id ?? "").trim();
      if (!name) continue;
      const meta = (row.meta ?? {}) as { entity_kind?: string; question?: string };
      const key = name.toLowerCase();
      const hit = map.get(key);
      if (hit) {
        hit.count += 1;
      } else {
        map.set(key, {
          name,
          kind: (meta.entity_kind ?? "topic").toLowerCase(),
          count: 1,
          last: row.created_at,
          question: meta.question ?? null,
        });
      }
    }

    const entries = [...map.values()].sort((a, b) => (a.last < b.last ? 1 : -1));
    const byKind: Record<string, number> = {};
    for (const e of entries) byKind[e.kind] = (byKind[e.kind] ?? 0) + 1;

    return { entries, byKind, total: entries.length };
  });
