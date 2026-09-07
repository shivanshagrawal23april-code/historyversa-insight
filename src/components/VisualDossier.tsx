import { ExternalLink } from "lucide-react";
import type { CuratedImage } from "@/lib/image-curator";

const ROLE_LABEL: Record<string, string> = {
  context: "Before the turning point",
  event: "The turning point",
  development: "The system at work",
  consequence: "What it changed",
};

function roleLabel(role: string): string {
  const hit = Object.keys(ROLE_LABEL).find((key) => role.includes(key));
  return hit ? ROLE_LABEL[hit]! : "Archive plate";
}

function credits(img: CuratedImage) {
  return [img.credit, img.licence].filter(Boolean).join(" · ") || "Collection record";
}

function posterTitle(value: string) {
  const lead = value.split(/[:—–]/)[0]?.trim() || value;
  return lead.split(/\s+/).slice(0, 7).join(" ");
}

/** A single image-led editorial poster. The reader sees the art first; the
 * historical title and one verified idea live inside the image composition. */
function HeroPoster({ image, headline }: { image: CuratedImage; headline?: string }) {
  const title = posterTitle(headline ?? image.plateTitle ?? image.concept ?? image.title);
  const fact = (image.takeaway ?? image.caption ?? "").replace(/\s+/g, " ").trim().slice(0, 180);

  return (
    <figure className="relative isolate overflow-hidden border border-gold/45 bg-ink shadow-[0_30px_80px_-35px_rgba(25,16,7,.92)]">
      <div className="relative h-[82svh] min-h-[560px] max-h-[900px]">
        <img
          src={image.thumb}
          alt={image.caption ?? image.title}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,transparent_0%,rgba(17,12,7,.18)_38%,rgba(12,9,6,.86)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/25 to-transparent" />
        <div className="pointer-events-none absolute inset-[10px] border border-gold/35 sm:inset-[16px]" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-7 sm:p-10">
          <p className="max-w-[65%] font-mono text-[8px] uppercase tracking-[0.27em] text-parchment/75">
            <span className="text-gold">{roleLabel(image.role)}</span>
            {image.dateLabel && <span className="ml-3 text-parchment/60">{image.dateLabel}</span>}
          </p>
          <a href={image.sourcePage} target="_blank" rel="noreferrer" aria-label={"Open source: " + image.title} className="grid h-8 w-8 place-items-center border border-gold/45 text-gold transition hover:bg-gold hover:text-ink">
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <figcaption className="absolute inset-x-0 bottom-0 p-7 sm:p-10 lg:p-14">
          <div className="max-w-3xl">
            <p className="mb-4 font-mono text-[8px] uppercase tracking-[0.28em] text-gold">HistoryVerse / archive poster</p>
            <h3 className="max-w-[10ch] font-serif text-[clamp(2.25rem,4.35vw,4.6rem)] leading-[0.83] tracking-[-0.045em] text-parchment [text-wrap:balance]">{title}</h3>
            {fact && <p className="mt-4 max-w-md border-l border-gold/70 pl-4 font-serif text-sm leading-snug text-parchment/90 sm:text-base">{fact}</p>}
            <p className="mt-5 font-mono text-[8px] uppercase tracking-[0.16em] text-parchment/60">{credits(image).slice(0, 115)}</p>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}

function ArchiveStrip({ images }: { images: CuratedImage[] }) {
  if (!images.length) return null;
  return (
    <section className="mt-4 grid gap-4 md:grid-cols-3" aria-label="Supporting archive plates">
      {images.slice(0, 3).map((image, index) => (
        <figure key={image.key} className="group relative min-h-[330px] overflow-hidden border border-ink/20 bg-ink">
          <img src={image.thumb} alt={image.caption ?? image.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
          <div className="absolute inset-[7px] border border-parchment/20" />
          <figcaption className="absolute inset-x-0 bottom-0 p-5">
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-gold">{String(index + 2).padStart(2, "0")} · {roleLabel(image.role)}</p>
            <h4 className="mt-2 font-serif text-2xl leading-[.88] text-parchment">{image.plateTitle ?? image.concept ?? image.title}</h4>
            <p className="mt-2 font-serif text-sm leading-snug text-parchment/85">{(image.takeaway ?? image.caption ?? "").slice(0, 110)}</p>
            <a href={image.sourcePage} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.14em] text-gold hover:text-parchment">
              Collection source <ExternalLink className="h-3 w-3" />
            </a>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}

export function VisualDossier({ images, headline }: { images: CuratedImage[]; headline?: string | undefined }) {
  if (!images.length) return null;
  const hero = [...images].sort((a, b) => b.score - a.score)[0]!;
  const rest = images.filter((image) => image.key !== hero.key);

  return (
    <section aria-label="Visual historical story">
      <HeroPoster image={hero} headline={headline} />
      <ArchiveStrip images={rest} />
    </section>
  );
}
