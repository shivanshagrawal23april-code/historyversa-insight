import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { curateVisuals } from "@/lib/archive-images.functions";
import type { ContextVisual } from "@/lib/answer-context";
import type { CuratedImage } from "@/lib/image-curator";
import { VisualDossier } from "@/components/VisualDossier";
import {
  HistoricalEditorialPoster,
  findEditorialExhibit,
} from "@/components/HistoricalEditorialPoster";

/** Anonymous-reader fallback: visual identity survives refreshes and future visits
 * on this browser. When Supabase becomes healthy, this same contract can be
 * synchronised to the reader's durable profile without allowing a repeat. */
const VISUAL_MEMORY_KEY = "historyverse:seen-archive-plates:v1";

function loadSeenPlates(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(VISUAL_MEMORY_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((key): key is string => typeof key === "string").slice(-2_500) : [];
  } catch {
    return [];
  }
}

function persistSeenPlates(keys: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VISUAL_MEMORY_KEY, JSON.stringify([...new Set(keys)].slice(-2_500)));
  } catch {
    // A full storage quota must not prevent the answer from rendering.
  }
}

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

function ArchiveLoadingStrip() {
  return (
    <section className="space-y-4 border-t border-ink/10 pt-7" aria-label="Retrieving archival imagery">
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow">Researching supporting archive plates</p>
        <p className="font-mono text-[9px] uppercase tracking-widest text-ink-muted">Distinct source plates</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="aspect-[3/2] border border-bronze/20 bg-ink/[0.04] animate-pulse" />
        <div className="aspect-[3/2] border border-bronze/20 bg-ink/[0.04] animate-pulse" />
      </div>
    </section>
  );
}

export function AnswerVisuals({
  cacheKey,
  visuals,
  subject,
  headline,
}: {
  cacheKey: string;
  visuals: ContextVisual[];
  subject?: string | undefined;
  headline?: string | undefined;
}) {
  const run = useServerFn(curateVisuals);
  const [seenPlateKeys, setSeenPlateKeys] = useState<string[]>(loadSeenPlates);
  const localExhibit = useMemo(() => findEditorialExhibit(subject), [subject]);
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
        excludeKeys: seenPlateKeys.slice(-2_500),
      },
    }),
  });
  const images = useMemo(() => unwrapImages(data), [data]);

  useEffect(() => {
    if (!images.length) return;
    setSeenPlateKeys((previous) => {
      const next = [...new Set([...previous, ...images.map((image) => image.key)])];
      persistSeenPlates(next);
      return next;
    });
  }, [images]);

  const localPoster = localExhibit ? (
    <HistoricalEditorialPoster
      exhibit={localExhibit}
      headline={headline}
      variationKey={cacheKey}
      height="168vh"
      className="rounded-sm"
    />
  ) : null;

  if (!visuals.length) return localPoster;

  if (isLoading) {
    return (
      <div className="editorial-archive-plates">
        {localPoster}
        <ArchiveLoadingStrip />
      </div>
    );
  }

  // For subjects represented in the permanent HistoryVerse museum, the first
  // visual is deliberately drawn only from bundled, approved exhibition art.
  // The researched collection remains below it as supporting evidence. Other
  // subjects retain the existing strict archive-only hero flow.
  if (!images.length) return localPoster;

  return (
    <div className="editorial-archive-plates">
      {localPoster}
      <VisualDossier images={images} headline={headline} supportingOnly={Boolean(localPoster)} />
    </div>
  );
}
