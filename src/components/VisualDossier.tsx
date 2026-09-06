import { ExternalLink } from "lucide-react";
import type { CuratedImage } from "@/lib/image-curator";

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

/** The image is the product. Copy is deliberately limited to a museum-label
 * hierarchy: a title, a date, and one restrained factual line. */
function Plate({ img, hero, index }: { img: CuratedImage; hero?: boolean; index: number }) {
  const title = img.plateTitle ?? img.concept ?? img.title;
  const fact = (img.takeaway ?? img.caption ?? "").replace(/\s+/g, " ").trim().slice(0, hero ? 150 : 108);
  return (
    <figure className="group relative overflow-hidden bg-ink">
      <div className={hero ? "relative h-[76svh] min-h-[520px] max-h-[760px]" : "relative h-[58svh] min-h-[360px] max-h-[540px]"}>
        <img
          src={img.thumb}
          alt={img.caption ?? img.title}
          loading={hero ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover transition duration-[1400ms] group-hover:scale-[1.025]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/35 via-transparent to-ink/80" />
        <div className="pointer-events-none absolute inset-[7px] border border-parchment/20" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-7">
          <div className="font-mono text-[8px] uppercase tracking-[0.26em] text-parchment/75">
            <span className="text-gold">{roleLabel(img.role)}</span> / {String(index).padStart(2, "0")}
            {img.dateLabel && <span className="ml-3 text-parchment/65">{img.dateLabel}</span>}
          </div>
          <a href={img.sourcePage} target="_blank" rel="noreferrer" aria-label={"Open source: " + img.title} className="text-parchment/70 transition hover:text-gold">
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9 lg:p-11">
          <div className={hero ? "max-w-2xl" : "max-w-md"}>
            <h3 className={hero ? "font-serif text-3xl leading-[0.9] tracking-[-0.02em] text-parchment sm:text-5xl" : "font-serif text-2xl leading-[0.95] text-parchment sm:text-3xl"}>{title}</h3>
            {fact && <p className="mt-3 max-w-xl font-serif text-sm leading-relaxed text-parchment/85 sm:text-[15px]">{fact}</p>}
            <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.17em] text-parchment/55">{img.credit ? img.credit.slice(0, 80) : "Collection record"}{img.licence ? " · " + img.licence : ""}</p>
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
    <section className="space-y-5 border-t border-ink/10 pt-7" aria-label="Visual historical story">
      <div className="flex items-baseline justify-between gap-4">
        <p className="eyebrow">Visual archive</p>
        {title && <p className="hidden max-w-[34%] text-right font-mono text-[8px] uppercase tracking-[0.18em] text-ink-muted sm:block">{title}</p>}
      </div>
      <Plate img={hero} hero index={1} />
      {rest.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {rest.map((img, index) => <Plate key={img.key} img={img} index={index + 2} />)}
        </div>
      )}
    </section>
  );
}
