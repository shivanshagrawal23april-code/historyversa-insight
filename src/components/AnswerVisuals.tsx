import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { curateVisuals } from "@/lib/archive-images.functions";
import type { ContextVisual } from "@/lib/answer-context";
import type { CuratedImage } from "@/lib/image-curator";
import { VisualDossier } from "@/components/VisualDossier";

/** Browser-session memory makes a plate ineligible once the reader has seen it.
 * This intentionally survives new questions but disappears on a full refresh. */
const seenPlateKeys = new Set<string>();

/** TanStack Start returns the array directly. The unwrapping below also accepts
 * the standard RPC envelopes used by adapters/proxies, so a transport wrapper
 * can never silently remove researched plates from the dossier. */
function unwrapImages(value: unknown): CuratedImage[] {
  if (Array.isArray(value)) {
    return value.filter((image): image is CuratedImage =>
      typeof image === "object" &&
      image !== null &&
      typeof (image as CuratedImage).key === "string" &&
      typeof (image as CuratedImage).thumb === "string" &&
      typeof (image as CuratedImage).title === "string",
    );
  }

  if (typeof value !== "object" || value === null) return [];
  const record = value as Record<string, unknown>;
  for (const candidate of [record.images, record.data, record.result]) {
    const images = unwrapImages(candidate);
    if (images.length) return images;
  }
  return [];
}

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
    retry: 1,
    retryDelay: 1200,
    queryFn: () => run({
      data: {
        subject,
        beats: visuals.slice(0, 6),
        max: Math.min(5, Math.max(3, visuals.length)),
        excludeKeys: [...seenPlateKeys],
      },
    }),
  });
  const images = useMemo(() => unwrapImages(data), [data]);

  useEffect(() => {
    images.forEach((image) => seenPlateKeys.add(image.key));
  }, [images]);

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

  // Do not fall back to bundled stock scenes: if the archive cannot supply a
  // distinct, credited plate, the answer remains image-clean instead of repeating.
  if (!images.length) return null;

  return <div className="editorial-archive-plates"><VisualDossier images={images} title={subject} /></div>;
}
