import { createServerFn } from "@tanstack/react-start";
import { isPostgrestJwtVerificationError, requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type JourneyEntry = {
  name: string;
  kind: string;
  count: number;
  last: string;
  question?: string | null;
};

export type JourneyRecommendation = { label: string; question: string; reason: string };

export type Journey = {
  entries: JourneyEntry[];
  byKind: Record<string, number>;
  total: number;
  lastQuestion?: string | null;
  recommendation?: JourneyRecommendation | null;
};

/** The persistent exploration layer — everything this reader has discovered. */
export const getJourney = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Journey> => {
    const { data, error } = await context.supabase
      .from("usage_events")
      .select("ref_id, meta, created_at")
      .eq("user_id", context.userId)
      .eq("kind", "discovery")
      .order("created_at", { ascending: false })
      .limit(600);
    if (isPostgrestJwtVerificationError(error)) {
      return { entries: [], byKind: {}, total: 0, lastQuestion: null, recommendation: null };
    }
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

    const lastQuestion = entries.find((entry) => entry.question)?.question ?? null;
    const frontier = [
      { kind: "battle", label: "Battlefield reasoning", question: "Choose one battle connected to what I have explored and explain the strategy, evidence, turning point, and aftermath.", reason: "You have not yet built a battlefield view of your journey." },
      { kind: "technology", label: "Technology and power", question: "Which technology most changed the societies in my journey, and what trade-offs did it create?", reason: "Add a technology lens to connect ideas with material change." },
      { kind: "person", label: "People behind the systems", question: "Choose a person connected to my journey and show how their choices interacted with larger institutions.", reason: "Move from topics to the people who made constrained choices." },
      { kind: "place", label: "Geography in action", question: "Map the most important places in my journey and explain how geography changed the outcome.", reason: "Turn your subjects into a spatial story." },
      { kind: "idea", label: "Ideas and institutions", question: "What idea or institution links the subjects I have explored, and how did it travel or change?", reason: "Trace a concept across time instead of studying one topic alone." },
    ];
    const recommendation = frontier.find((item) => (byKind[item.kind] ?? 0) < 2) ?? frontier[0];
    return { entries, byKind, total: entries.length, lastQuestion, recommendation };
  });
