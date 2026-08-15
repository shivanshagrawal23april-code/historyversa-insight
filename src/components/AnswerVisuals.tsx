import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { curateVisuals } from "@/lib/archive-images.functions";
import type { ContextVisual } from "@/lib/answer-context";
import { VisualDossier } from "@/components/VisualDossier";
import { EntityPlates } from "@/components/HistoricalMarkdown";

/**
 * Fetches curated archival imagery for one answer after the prose has rendered,
 * so an answer never waits on image retrieval. Bundled scenes remain the fallback.
 */
export function AnswerVisuals({
  cacheKey,
  visuals,
  subject,
  fallbackText,
}: {
  cacheKey: string;
  visuals: ContextVisual[];
  subject?: string | undefined;
  fallbackText: string;
}) {
  const run = useServerFn(curateVisuals);

  const { data, isLoading } = useQuery({
    queryKey: ["visuals", cacheKey],
    enabled: visuals.length > 0,
    staleTime: Infinity,
    retry: false,
    queryFn: () =>
      run({
        data: {
          subject: subject ?? undefined,
          beats: visuals.slice(0, 10).map((v) => ({
            concept: v.concept,
            category: v.category,
            era: v.era,
            query: v.query,
            role: v.role,
            caption: v.caption,
          })),
        },
      }),
  });

  if (visuals.length === 0) return <EntityPlates text={fallbackText} />;

  if (isLoading) {
    return (
      <section className="space-y-4 border-t border-ink/10 pt-7">
        <p className="eyebrow">Retrieving plates from the archive</p>
        <div className="grid sm:grid-cols-2 gap-5">
          {Array.from({ length: Math.min(2, visuals.length) }).map((_, i) => (
            <div key={i} className="aspect-[3/2] border border-bronze/20 bg-ink/[0.04] animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!data || data.length === 0) return <EntityPlates text={fallbackText} limit={4} />;

  // The archive may reject weak candidates; supplement a thin result with
  // verified exhibit plates instead of leaving the answer visually empty.
  const supplement = data.length < Math.min(3, visuals.length);
  return (
    <>
      <VisualDossier images={data} title={subject} />
      {supplement && <EntityPlates text={fallbackText} limit={Math.max(1, 4 - data.length)} />}
    </>
  );
}
