import { useMemo } from "react";
import { ArrowUpRight, Compass, MapPinned, Sparkles } from "lucide-react";
import { detectEntities, entityAsk, kindLabel, type Entity } from "@/data/entity-index";
import { EntityPlates, FollowUps, HistoricalMarkdown } from "@/components/HistoricalMarkdown";

type EditorialDossierProps = {
  content: string;
  question: string;
  folio: number;
  onAsk: (question: string) => void;
  disabled?: boolean;
};

const CONTEXT_BLOCK = /\[\[CONTEXT\]\][\s\S]*?\[\[\/CONTEXT\]\]/gi;
const MARKDOWN_LINK = /\[([^\]]+)\]\([^\)]+\)/g;

function readableText(content: string) {
  return content
    .replace(CONTEXT_BLOCK, "")
    .replace(MARKDOWN_LINK, "$1")
    .replace(/^[#>*\-\d.\s]+/gm, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function fieldNote(content: string) {
  const clean = readableText(content);
  const sentence = clean.match(/^(.{90,430}?[.!?])(?:\s|$)/);
  return sentence?.[1] ?? clean.slice(0, 430);
}

function visualEntities(entities: Entity[]) {
  return entities.filter((entity) => Boolean(entity.image)).slice(0, 4);
}

function VisualSpread({ entities, onAsk, disabled }: { entities: Entity[]; onAsk: (question: string) => void; disabled?: boolean }) {
  if (!entities.length) return null;
  const [lead, second, third] = entities;
  return (
    <section className="visual-spread" aria-label="Visual archive">
      <div className="visual-spread__heading">
        <div>
          <p className="museum-label">The subject in view</p>
          <h3>Images, places &amp; historical connections</h3>
        </div>
        <MapPinned className="h-5 w-5 text-gold" />
      </div>
      <div className="visual-spread__grid">
        <VisualTile entity={lead} index={1} featured onAsk={onAsk} disabled={disabled} />
        {second && <VisualTile entity={second} index={2} onAsk={onAsk} disabled={disabled} />}
        {third && <VisualTile entity={third} index={3} onAsk={onAsk} disabled={disabled} />}
      </div>
    </section>
  );
}

function VisualTile({ entity, index, featured = false, onAsk, disabled }: { entity: Entity; index: number; featured?: boolean; onAsk: (question: string) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onAsk(entityAsk(entity))}
      disabled={disabled}
      className={`visual-tile group ${featured ? "visual-tile--featured" : ""}`}
    >
      <img src={entity.image!} alt="" aria-hidden="true" className="visual-tile__image" />
      <div className="visual-tile__veil" />
      <span className="visual-tile__number">PL. {String(index).padStart(2, "0")}</span>
      <span className="visual-tile__caption">
        <span className="museum-label">{kindLabel(entity.kind)}</span>
        <span className="visual-tile__name">{entity.label}</span>
        <span className="visual-tile__span">{entity.span}</span>
      </span>
      <ArrowUpRight className="visual-tile__arrow h-4 w-4" />
    </button>
  );
}

export function EditorialDossier({ content, question, folio, onAsk, disabled }: EditorialDossierProps) {
  const derived = useMemo(() => {
    const entities = detectEntities(content, 10);
    const visuals = visualEntities(entities);
    return {
      entities,
      visuals,
      featured: visuals[0] ?? entities.find((entity) => entity.image) ?? null,
      note: fieldNote(content),
      followUps: [...new Set(entities.slice(0, 4).map((entity) => entityAsk(entity)))],
    };
  }, [content]);

  return (
    <section className="editorial-dossier editorial-dossier--wide ink-bleed-in" aria-label={`HistoryVerse dossier for ${question}`}>
      <header className="editorial-hero">
        {derived.featured?.image && <img src={derived.featured.image} alt="" aria-hidden="true" className="editorial-hero__image" />}
        <div className="editorial-hero__veil" />
        <div className="editorial-hero__grain" />
        <div className="editorial-hero__type" aria-hidden="true">HISTORY</div>
        <div className="editorial-hero__bars" aria-hidden="true"><i /><i /><i /><i /><i /></div>

        <div className="relative z-10 flex min-h-[430px] sm:min-h-[520px] flex-col justify-between p-7 sm:p-12 lg:p-16">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="museum-label">HistoryVerse · folio {String(folio).padStart(3, "0")}</p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.24em] text-stone">Evidence-led dispatch</p>
            </div>
            <div className="editorial-hero__seal"><Compass className="h-4 w-4" /><span>HV</span></div>
          </div>

          <div className="max-w-5xl">
            {derived.featured && <p className="museum-label mb-4">{kindLabel(derived.featured.kind)} · {derived.featured.label}</p>}
            <h2 className="editorial-hero__title">{question}</h2>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono uppercase tracking-[0.18em] text-parchment/70">
              <span>Archive reading</span><span className="h-px w-8 bg-gold/70" /><span>Evidence · context · interpretation</span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
            <p className="max-w-md font-serif text-base italic leading-relaxed text-parchment/75">
              A curated historical dossier designed to be explored, not just read.
            </p>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-gold">Open the archive</span>
          </div>
        </div>
      </header>

      <div className="editorial-dossier__body editorial-dossier__body--wide">
        <main className="editorial-paper editorial-paper--wide">
          <div className="editorial-paper__topline"><span>Reading note</span><span>HV / {String(folio).padStart(3, "0")}</span></div>

          <section className="editorial-field-note">
            <div className="editorial-field-note__mark"><Sparkles className="h-4 w-4" /></div>
            <div>
              <p className="museum-label text-bronze-deep">HistoryVerse field note</p>
              <p className="mt-2 font-serif text-2xl sm:text-3xl leading-[1.05] text-ink-2">{derived.note}</p>
            </div>
          </section>

          <VisualSpread entities={derived.visuals} onAsk={onAsk} disabled={disabled} />

          <div className="editorial-narrative editorial-narrative--wide">
            <HistoricalMarkdown>{content}</HistoricalMarkdown>
          </div>

          <FollowUps items={derived.followUps} onAsk={onAsk} disabled={disabled} />
        </main>

        <aside className="editorial-sidebar editorial-sidebar--wide">
          <div className="editorial-index">
            <div className="flex items-center justify-between gap-3">
              <p className="museum-label">Archive index</p>
              <span className="font-mono text-[9px] tracking-[0.16em] text-ink-muted">{String(derived.entities.length).padStart(2, "0")} LINKS</span>
            </div>
            <div className="mt-4 divide-y divide-ink/10">
              {derived.entities.slice(0, 6).map((entity, index) => (
                <button key={entity.id} type="button" onClick={() => onAsk(entityAsk(entity))} disabled={disabled} className="group flex w-full items-center gap-3 py-3 text-left disabled:opacity-40">
                  <span className="font-mono text-[10px] text-bronze-deep">{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-xl leading-none text-ink-2">{entity.label}</span>
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.15em] text-ink-muted">{kindLabel(entity.kind)}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-bronze opacity-70 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </button>
              ))}
              {derived.entities.length === 0 && <p className="py-3 font-serif italic text-sm text-ink-muted">Connected people, places and events appear here as you explore.</p>}
            </div>
          </div>
          <div className="mt-5"><EntityPlates text={content} limit={4} /></div>
        </aside>
      </div>
    </section>
  );
}
