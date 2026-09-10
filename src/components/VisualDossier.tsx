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

function posterTitle(value: string) {
  const lead = value.split(/[:—–]/)[0]?.trim() || value;
  return lead.split(/\s+/).slice(0, 7).join(" ");
}

function credits(image: CuratedImage) {
  return [image.credit, image.licence].filter(Boolean).join(" · ") || "Collection record";
}

function posterVariant(key: string) {
  return [...key].reduce((total, char) => total + char.charCodeAt(0), 0) % 3;
}

function PosterHero({ image, headline }: { image: CuratedImage; headline?: string }) {
  const title = posterTitle(headline ?? image.plateTitle ?? image.concept ?? image.title);
  const fact = (image.takeaway ?? image.caption ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
  const variant = posterVariant(image.key);
  const source = (
    <a href={image.sourcePage} target="_blank" rel="noreferrer" aria-label={"Open source: " + image.title} className="inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.18em] transition hover:opacity-65">
      Collection source <ExternalLink className="h-3 w-3" />
    </a>
  );

  if (variant === 0) {
    return (
      <figure className="relative isolate min-h-[680px] overflow-hidden border border-ink/20 bg-[#e9e0cf] shadow-[0_30px_80px_-35px_rgba(25,16,7,.92)] lg:min-h-[760px]">
        <div className="absolute inset-y-0 right-0 w-[58%] bg-ink sm:w-[60%]">
          <img src={image.thumb} alt={image.caption ?? image.title} loading="eager" className="h-full w-full object-cover opacity-95" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/50 via-transparent to-transparent" />
        </div>
        <div className="absolute inset-[14px] border border-ink/20" />
        <div className="relative z-10 flex min-h-[680px] flex-col justify-between p-7 sm:p-11 lg:min-h-[760px] lg:p-14">
          <div className="flex items-start justify-between text-ink">
            <p className="font-mono text-[8px] uppercase tracking-[0.27em] text-bronze-deep">{roleLabel(image.role)} {image.dateLabel && <span className="ml-2">/ {image.dateLabel}</span>}</p>
            <span className="text-ink/70 sm:hidden">{source}</span>
          </div>
          <div className="max-w-[57%] sm:max-w-[48%]">
            <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-crimson">HistoryVerse / visual archive</p>
            <h3 className="mt-5 font-serif text-[clamp(2.8rem,5.6vw,6rem)] leading-[0.78] tracking-[-0.055em] text-ink-2 [text-wrap:balance]">{title}</h3>
            {fact && <p className="mt-6 max-w-sm border-l-2 border-crimson pl-4 font-serif text-base leading-snug text-ink-soft">{fact}</p>}
          </div>
          <div className="hidden max-w-[43%] font-mono text-[8px] uppercase tracking-[0.15em] text-ink-muted sm:block">{credits(image).slice(0, 120)}<span className="mt-3 block text-bronze-deep">{source}</span></div>
        </div>
      </figure>
    );
  }

  if (variant === 1) {
    return (
      <figure className="relative isolate min-h-[680px] overflow-hidden border border-gold/50 bg-[#270d12] shadow-[0_30px_80px_-35px_rgba(25,16,7,.92)] lg:min-h-[760px]">
        <div className="absolute inset-x-[12%] top-[11%] bottom-[19%] overflow-hidden border border-gold/45 bg-ink sm:inset-x-[28%]">
          <img src={image.thumb} alt={image.caption ?? image.title} loading="eager" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
        </div>
        <div className="absolute inset-[14px] border border-gold/30" />
        <div className="relative z-10 flex min-h-[680px] flex-col justify-between p-7 text-parchment sm:p-11 lg:min-h-[760px] lg:p-14">
          <div className="flex items-start justify-between">
            <p className="font-mono text-[8px] uppercase tracking-[0.27em] text-gold">{roleLabel(image.role)} {image.dateLabel && <span className="ml-2">/ {image.dateLabel}</span>}</p>
            {source}
          </div>
          <div className="max-w-[78%]">
            <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-gold">HistoryVerse / visual archive</p>
            <h3 className="mt-4 font-serif text-[clamp(2.6rem,5.25vw,5.7rem)] leading-[0.8] tracking-[-0.05em] text-parchment [text-wrap:balance]">{title}</h3>
            {fact && <p className="mt-5 max-w-lg font-serif text-base leading-snug text-parchment/90">{fact}</p>}
          </div>
          <p className="max-w-md font-mono text-[8px] uppercase tracking-[0.15em] text-parchment/60">{credits(image).slice(0, 120)}</p>
        </div>
      </figure>
    );
  }

  return (
    <figure className="relative isolate min-h-[680px] overflow-hidden border border-ink/30 bg-[#12110f] shadow-[0_30px_80px_-35px_rgba(25,16,7,.92)] lg:min-h-[760px]">
      <div className="absolute inset-y-0 left-0 w-[62%] overflow-hidden sm:w-[58%]">
        <img src={image.thumb} alt={image.caption ?? image.title} loading="eager" className="h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-ink/25 to-ink" />
      </div>
      <div className="absolute inset-[14px] border border-gold/30" />
      <div className="relative z-10 flex min-h-[680px] flex-col justify-between p-7 text-parchment sm:p-11 lg:min-h-[760px] lg:p-14">
        <div className="flex items-start justify-between">
          <p className="font-mono text-[8px] uppercase tracking-[0.27em] text-gold">{roleLabel(image.role)} {image.dateLabel && <span className="ml-2">/ {image.dateLabel}</span>}</p>
          {source}
        </div>
        <div className="ml-auto max-w-[52%] sm:max-w-[43%]">
          <p className="font-mono text-[8px] uppercase tracking-[0.25em] text-gold">HistoryVerse / visual archive</p>
          <h3 className="mt-5 font-serif text-[clamp(2.4rem,4.8vw,5.4rem)] leading-[0.8] tracking-[-0.05em] text-parchment [text-wrap:balance]">{title}</h3>
          {fact && <p className="mt-6 border-l border-gold/70 pl-4 font-serif text-base leading-snug text-parchment/90">{fact}</p>}
        </div>
        <p className="ml-auto max-w-[43%] font-mono text-[8px] uppercase tracking-[0.15em] text-parchment/55">{credits(image).slice(0, 120)}</p>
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
            <h4 className="mt-2 font-serif text-2xl leading-[.88] text-parchment">{posterTitle(image.plateTitle ?? image.concept ?? image.title)}</h4>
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

export function VisualDossier({
  images,
  headline,
  supportingOnly = false,
}: {
  images: CuratedImage[];
  headline?: string | undefined;
  supportingOnly?: boolean;
}) {
  if (!images.length) return null;
  const hero = [...images].sort((a, b) => b.score - a.score)[0]!;

  if (supportingOnly) {
    return <ArchiveStrip images={images} />;
  }

  return (
    <section aria-label="Visual historical story">
      <PosterHero image={hero} headline={headline} />
      <ArchiveStrip images={images.filter((image) => image.key !== hero.key)} />
    </section>
  );
}
