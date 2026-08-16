import { useMemo } from "react";
import { ArrowUpRight, Compass, Sparkles } from "lucide-react";
import { detectEntities, entityAsk, kindLabel, type Entity } from "@/data/entity-index";
import { FollowUps, HistoricalMarkdown } from "@/components/HistoricalMarkdown";
import { AnswerVisuals } from "@/components/AnswerVisuals";
import { parseAnswer, type ContextVisual } from "@/lib/answer-context";

type EditorialDossierProps = {
  content: string;
  question: string;
  folio: number;
  onAsk: (question: string) => void;
  disabled?: boolean;
};

const MARKDOWN_LINK = /\[([^\]]+)\]\([^\)]+\)/g;

function readableText(content: string) {
  return content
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

function queryFor(entity: Entity, n: number) {
  if (entity.kind === "figure") return `${entity.label} historical portrait painting engraving`;
  if (entity.kind === "battle") return `${entity.label} historical battle map painting`;
  const endings = ["historical architecture", "manuscript artifact", "painting map"];
  return `${entity.label} ${endings[n % endings.length]}`;
}

/** Safety net when the model did not return a visual brief. These are searches,
 * not bundled artwork, so every answer remains tied to its own subject. */
function fallbackVisuals(question: string, entities: Entity[]): ContextVisual[] {
  const subject = question.replace(/[?!.]+$/g, "").trim();
  const base: ContextVisual[] = [
    {
      concept: subject,
      category: "historical map",
      query: `${subject} historical map`,
      role: "context",
      caption: "A period map or route that situates the inquiry.",
    },
  ];

  const categories = ["architecture", "artifact or manuscript", "period art or portrait", "archive document"];
  for (const [index, entity] of entities.slice(0, 4).entries()) {
    base.push({
      concept: entity.label,
      category: categories[index]!,
      era: entity.span,
      query: queryFor(entity, index),
      role: index === 0 ? "event" : index === 1 ? "development" : "consequence",
      caption: `${entity.label} in the historical record.`,
    });
  }
  return base;
}

export function EditorialDossier({ content, question, folio, onAsk, disabled }: EditorialDossierProps) {
  const derived = useMemo(() => {
    const parsed = parseAnswer(content);
    const entities = detectEntities(parsed.body, 10);
    return {
      body: parsed.body,
      entities,
      note: fieldNote(parsed.body),
      visuals: parsed.context.visuals.length ? parsed.context.visuals : fallbackVisuals(question, entities),
      followUps: [...new Set(entities.slice(0, 4).map((entity) => entityAsk(entity)))],
    };
  }, [content, question]);

  return (
    <section className="editorial-dossier editorial-dossier--wide ink-bleed-in" aria-label={`HistoryVerse dossier for ${question}`}>
      <header className="editorial-hero editorial-hero--research">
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
            <p className="museum-label mb-4">Research-led visual dossier</p>
            <h2 className="editorial-hero__title">{question}</h2>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono uppercase tracking-[0.18em] text-parchment/70">
              <span>Archive reading</span><span className="h-px w-8 bg-gold/70" /><span>Evidence · context · interpretation</span>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-6">
            <p className="max-w-md font-serif text-base italic leading-relaxed text-parchment/75">
              Each plate is selected for this inquiry from the historical record, with its source shown below it.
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

          <AnswerVisuals
            cacheKey={`dossier-${folio}-${question}`}
            visuals={derived.visuals}
            subject={question}
          />

          <div className="editorial-narrative editorial-narrative--wide">
            <HistoricalMarkdown>{derived.body}</HistoricalMarkdown>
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
          <div className="mt-5 border border-ink/15 bg-parchment-2/50 p-5">
            <p className="museum-label">Visual provenance</p>
            <p className="mt-2 font-serif text-sm italic leading-relaxed text-ink-muted">
              Original archival plates are selected per inquiry. Creator, licence and collection links sit below each image.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
