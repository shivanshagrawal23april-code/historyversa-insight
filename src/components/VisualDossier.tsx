import { ExternalLink } from "lucide-react";
import type { CuratedImage } from "@/lib/image-curator";

/** Visual-first historical storytelling. Authentic archive material remains intact;
 * type is composed as responsive editorial layers, never burned into the source image. */
const ROLE_LABEL: Record<string, string> = {
  context: "Context",
  event: "The event",
  development: "What changed",
  consequence: "The consequence",
};

function roleLabel(role: string): string {
  const hit = Object.keys(ROLE_LABEL).find((key) => role.includes(key));
  return hit ? ROLE_LABEL[hit]! : "Archive plate";
}

function Plate({ img, hero, index }: { img: CuratedImage; hero?: boolean; index: number }) {
  const plateTitle = img.plateTitle ?? img.concept ?? img.title;
  const takeaway = img.takeaway ?? img.caption ?? img.description ?? "Open the collection record to inspect this visual evidence.";
  return (
    <figure className={hero ? "group relative overflow-hidden border border-gold/50 bg-ink shadow-[0_25px_60px_rgba(38,25,16,0.22)]" : "group relative overflow-hidden border border-bronze/45 bg-ink"}>
      <div className={hero ? "relative min-h-[560px] sm:min-h-[640px] lg:min-h-[720px]" : "relative min-h-[380px] sm:min-h-[440px]"}>
        <img
          src={img.thumb}
          alt={img.caption ?? img.title}
          loading={hero ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-[1.035]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/65 via-transparent to-ink/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,transparent_28%,rgba(20,13,9,0.35)_100%)]" />
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-parchment/10" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 sm:p-7">
          <div className="max-w-[72%]">
            <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-gold">{roleLabel(img.role)} · plate {String(index).padStart(2, "0")}</p>
            {img.dateLabel && <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-parchment/75">{img.dateLabel}</p>}
          </div>
          <span className="border border-gold/60 bg-ink/40 px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-gold">HV</span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-10">
          <div className={hero ? "max-w-3xl" : "max-w-xl"}>
            <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.24em] text-gold/90">{img.category}</p>
            <h3 className={hero ? "font-serif text-4xl leading-[0.9] text-parchment sm:text-6xl lg:text-7xl" : "font-serif text-3xl leading-[0.92] text-parchment sm:text-4xl"}>{plateTitle}</h3>
            <p className={hero ? "mt-4 max-w-2xl font-serif text-lg leading-relaxed text-parchment/90 sm:text-xl" : "mt-3 font-serif text-base leading-relaxed text-parchment/90"}>{takeaway}</p>
            <a
              href={img.sourcePage}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 border border-parchment/35 bg-ink/35 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-parchment transition hover:border-gold hover:text-gold"
            >
              {img.credit ? "Collection: " + img.credit.slice(0, 42) : "Open collection record"} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function VisualDossier({ images, title }: { images: CuratedImage[]; title?: string | undefined }) {
  if (!images.length) return null;

  const hero = [...images].sort((a, b) => {
    const weight = (image: CuratedImage) => {
      const category = image.category.toLowerCase();
      return image.score + (/(painting|portrait|artifact|architecture|sculpture)/.test(category) ? 1.6 : 0) - (/(map|document)/.test(category) ? 0.35 : 0);
    };
    return weight(b) - weight(a);
  })[0]!;
  const rest = images.filter((image) => image.key !== hero.key);

  return (
    <section className="space-y-6 border-t border-ink/10 pt-7" aria-label="Visual historical story">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="eyebrow">The visual story</p>
          <p className="mt-1 font-serif text-sm italic text-ink-muted">Read the history through its surviving images, objects, and records.</p>
        </div>
        {title && <p className="hidden max-w-[34%] text-right font-mono text-[9px] uppercase tracking-widest text-ink-muted sm:block">{title}</p>}
      </div>

      <Plate img={hero} hero index={1} />

      {rest.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {rest.map((img, index) => <Plate key={img.key} img={img} index={index + 2} />)}
        </div>
      )}
    </section>
  );
}
