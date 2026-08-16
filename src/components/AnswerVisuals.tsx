import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { curateVisuals } from "@/lib/archive-images.functions";
import type { ContextVisual } from "@/lib/answer-context";
import { VisualDossier } from "@/components/VisualDossier";

/** Browser-session memory makes a plate ineligible once the reader has seen it.
 * This intentionally survives new questions but disappears on a full refresh. */
const seenPlateKeys = new Set<string>();

export function AnswerVisuals({
  cacheKey,
  visuals,
  subject,
}: {
  cacheKey: string;
  visuals: ContextVisual[];
  subject?: string | undefined;
}) {
  const run = useServerFn(curateVisuals);
  const { data, isLoading } = useQuery({
    queryKey: ["research-visuals", cacheKey],
    enabled: visuals.length > 0,
    staleTime: Infinity,
    retry: false,
    queryFn: () => run({
      data: {
        subject,
        beats: visuals.slice(0, 6),
        max: Math.min(5, Math.max(3, visuals.length)),
        excludeKeys: [...seenPlateKeys],
      },
    }),
  });

  useEffect(() => {
    console.info("[HistoryVerse visual client] result", { isArray: Array.isArray(data), length: Array.isArray(data) ? data.length : null, data });
    data?.forEach((image) => seenPlateKeys.add(image.key));
  }, [data]);

  if (!visuals.length) return null;

  if (isLoading) {
    return (
      <section className="space-y-4 border-t border-ink/10 pt-7" aria-label="Retrieving archival imagery">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow">Researching the visual archive</p>
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">Distinct source plates</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="aspect-[3/2] border border-bronze/20 bg-ink/[0.04] animate-pulse" />
          <div className="aspect-[3/2] border border-bronze/20 bg-ink/[0.04] animate-pulse" />
        </div>
      </section>
    );
  }

  if (!data?.length) return null;

  return <div className="editorial-archive-plates"><VisualDossier images={data} title={subject} /></div>;
}
