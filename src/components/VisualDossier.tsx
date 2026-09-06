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
      <div className={`relative overflow-hidden border border-bronze/30 bg-ink/5 ${tall ? "aspect-[4/5]" : "aspect-[3/2]"}`}>
        <img
          src={img.thumb}
          alt={img.caption ?? img.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        />
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-parchment/10" />
      </div>
      <figcaption className="mt-2.5 space-y-1">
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

  // A map can be essential context without being the cinematic cover. Prefer the
  // strongest period-art / portrait / artifact / architecture plate as the hero.
  const hero = [...images].sort((a, b) => {
    const weight = (image: CuratedImage) => {
      const category = image.category.toLowerCase();
      return image.score + (/(painting|portrait|artifact|architecture|sculpture)/.test(category) ? 1.6 : 0) - (/(map|document)/.test(category) ? 0.35 : 0);
    };
    return weight(b) - weight(a);
  })[0]!;
  const rest = images.filter((image) => image.key !== hero.key);
  const portraitHeavy = images.filter((i) => i.height > i.width).length > images.length / 2;

  return (
    <section className="space-y-5 border-t border-ink/10 pt-7">
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow">Plates from the archive</p>
        {title && <p className="font-mono text-[9.5px] uppercase tracking-widest text-ink-muted">{title}</p>}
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
