import { ExternalLink } from "lucide-react";
import type { CuratedImage } from "@/lib/image-curator";

/**
 * Adaptive editorial presentation for curated archival imagery.
 * The layout is chosen from how many images survived curation and their shape —
 * never a fixed grid, never padded.
 */

const ROLE_LABEL: Record<string, string> = {
  context: "Context",
  event: "The event",
  development: "What followed",
  consequence: "Consequence",
};

function roleLabel(role: string): string {
  const hit = Object.keys(ROLE_LABEL).find((k) => role.includes(k));
  return hit ? ROLE_LABEL[hit]! : "Plate";
}

function Plate({ img, tall }: { img: CuratedImage; tall?: boolean }) {
  return (
    <figure className="group">
      <div className={`relative overflow-hidden gilt-frame bg-ink/5 ${tall ? "aspect-[4/5]" : "aspect-[3/2]"}`}>
        <img
          src={img.thumb}
          alt={img.caption ?? img.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        />
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-parchment/10" />
      </div>
      <figcaption className="mt-3 space-y-1 border-l border-bronze/50 pl-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-bronze-deep">
          {roleLabel(img.role)} · {img.category}
        </p>
        <p className="font-serif text-[13.5px] leading-snug text-ink-2">{img.caption ?? img.title}</p>
        <a
          href={img.sourcePage}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[10px] text-ink-muted hover:text-bronze-deep transition"
        >
          {img.credit ? img.credit.slice(0, 60) : "Wikimedia Commons"}
          {img.licence ? ` · ${img.licence}` : ""}
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      </figcaption>
    </figure>
  );
}

export function VisualDossier({ images, title }: { images: CuratedImage[]; title?: string | undefined }) {
  if (!images.length) return null;

  const [hero, ...rest] = images;
  const portraitHeavy = images.filter((i) => i.height > i.width).length > images.length / 2;

  return (
    <section className="space-y-6 border-t border-ink/20 pt-8 mt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="museum-label">Visual evidence · {String(images.length).padStart(2, "0")}</p>
          <h2 className="serif-display text-3xl md:text-4xl text-ink-2 mt-1">Plates from the archive</h2>
        </div>
        {title && <p className="font-mono text-[9.5px] uppercase tracking-widest text-ink-muted text-right max-w-40">{title}</p>}
      </div>

      {/* One image: cinematic hero */}
      {images.length === 1 && <Plate img={hero!} />}

      {/* Two or three: asymmetric editorial pair / triptych */}
      {images.length === 2 && (
        <div className="grid sm:grid-cols-[1.35fr_1fr] gap-6 items-start">
          {images.map((img) => (
            <Plate key={img.key} img={img} tall={portraitHeavy} />
          ))}
        </div>
      )}
      {images.length === 3 && (
        <div className="grid sm:grid-cols-3 gap-5 items-start">
          {images.map((img, i) => (
            <div key={img.key} className={i === 0 ? "sm:col-span-2" : ""}>
              <Plate img={img} tall={i !== 0 && portraitHeavy} />
            </div>
          ))}
        </div>
      )}

      {/* Four or more: hero + museum sequence */}
      {images.length >= 4 && (
        <div className="space-y-6">
          <Plate img={hero!} />
          <div className={`grid gap-5 ${portraitHeavy ? "grid-cols-2 md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {rest.map((img) => (
              <Plate key={img.key} img={img} tall={portraitHeavy} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
