import { useMemo, useState } from "react";
import { BookOpen, ChevronDown, ExternalLink, ShieldCheck } from "lucide-react";
import { detectEntities, entityAsk, type Entity } from "@/data/entity-index";
import { FollowUps, HistoricalMarkdown } from "@/components/HistoricalMarkdown";
import { AnswerVisuals } from "@/components/AnswerVisuals";
import { parseAnswer, type ContextSource, type ContextVisual } from "@/lib/answer-context";

type EditorialDossierProps = {
  content: string;
  question: string;
  folio: number;
  onAsk: (question: string) => void;
  disabled?: boolean;
};

const MARKDOWN_LINK = /\[([^\]]+)\]\([^\)]+\)/g;

function editorialHeadline(headline: string | undefined, summary: string | undefined, question: string) {
  const candidate = headline?.trim() ?? "";
  if (candidate && !/^(how|why|what|when|where|who)\b/i.test(candidate)) return candidate;
  const hook = (summary ?? "").replace(/\s+/g, " ").trim().split(/\s+/).slice(0, 5).join(" ");
  return hook.length >= 10 ? hook : question;
}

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
  const sentence = clean.match(/^(.{90,260}?[.!?])(?:\s|$)/);
  return sentence?.[1] ?? clean.slice(0, 260);
}

function queryFor(entity: Entity, n: number) {
  if (entity.kind === "figure") return `${entity.label} historical portrait painting engraving`;
  if (entity.kind === "battle") return `${entity.label} historical battle map painting`;
  const endings = ["historical architecture", "manuscript artifact", "painting map"];
  return `${entity.label} ${endings[n % endings.length]}`;
}

function questionAnchors(question: string) {
  const aliases: Record<string, string> = { roman: "rome", romans: "rome", rome: "rome", greek: "greece", greece: "greece" };
  const ignored = new Set(["what", "when", "where", "which", "why", "how", "with", "from", "that", "this", "have", "does", "did", "were", "was", "became", "become", "powerful", "history", "historical"]);
  return [...new Set(question.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3 && !ignored.has(word)).map((word) => aliases[word] ?? word))];
}

function relevantVisuals(visuals: ContextVisual[], question: string) {
  const anchors = questionAnchors(question);
  if (!anchors.length) return visuals;
  return visuals.filter((visual) => {
    const text = `${visual.concept} ${visual.query} ${visual.caption ?? ""}`.toLowerCase();
    return anchors.some((anchor) => text.includes(anchor) || (anchor === "rome" && /roman|rome/.test(text)) || (anchor === "greece" && /greek|greece/.test(text)));
  });
}

function fallbackVisuals(question: string, entities: Entity[]): ContextVisual[] {
  const subject = question.replace(/[?!.]+$/g, "").trim();
  const base: ContextVisual[] = [
    {
      concept: subject,
      category: "period art or painting",
      query: `${subject} historical painting`,
      role: "event",
      caption: "A period work that gives the central historical subject a human and visual presence.",
    },
    {
      concept: subject,
      category: "historical map",
      query: `${subject} historical map`,
      role: "context",
      caption: "A period map or route that situates the inquiry.",
    },
    {
      concept: subject,
      category: "artifact or manuscript",
      query: `${subject} museum artifact manuscript`,
      role: "development",
      caption: "An object or document from the material historical record.",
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

function EvidenceCards({ sources }: { sources: ContextSource[] }) {
  return (
    <section className="mt-10 border-t border-ink/15 pt-7" aria-label="Evidence and sources">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="museum-label text-bronze-deep">Evidence & sources</p>
          <h3 className="mt-1 font-serif text-3xl text-ink-2">Open the record yourself</h3>
        </div>
        <p className="max-w-sm font-serif text-sm italic leading-relaxed text-ink-muted">
          Citation markers in the story open these direct source pages.
        </p>
      </div>
      {sources.length ? (
        <div className="mt-5 grid gap-3">
          {sources.map((source, index) => {
            const details = [source.author || source.publisher, source.year, source.kind, source.locator].filter(Boolean);
            return (
              <article key={source.url} className="border border-ink/15 bg-parchment-2/55 p-4 sm:p-5">
                <div className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border border-bronze/45 font-mono text-[10px] text-bronze-deep">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl leading-tight text-ink-2">{source.title}</p>
                        {details.length > 0 && <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">{details.join(" · ")}</p>}
                      </div>
                      <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 border border-bronze/35 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-bronze-deep transition hover:border-bronze hover:bg-gold/10">
                        Open direct page <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <p className="mt-3 flex gap-2 font-serif text-sm leading-relaxed text-ink-muted">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze" />
                      <span><strong className="font-semibold text-ink-2">This supports:</strong> {source.supports ?? "This evidence card does not have a verified claim-level annotation yet."}</span>
                    </p>
                    <p className="mt-2 flex gap-2 font-mono text-[9px] leading-relaxed uppercase tracking-[0.1em] text-ink-muted">
                      <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-bronze" />
                      <span>{source.verification ?? "Direct-page status has not been independently verified."}</span>
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 border border-dashed border-ink/20 bg-parchment-2/45 p-5 font-serif italic text-sm leading-relaxed text-ink-muted">
          No direct-page evidence could be verified for this response. HistoryVerse has not substituted generic links or invented citations.
        </div>
      )}
    </section>
  );
}

export function EditorialDossier({ content, question, folio, onAsk, disabled }: EditorialDossierProps) {
  const [researchOpen, setResearchOpen] = useState(false);
  const derived = useMemo(() => {
    const parsed = parseAnswer(content);
    const entities = detectEntities(parsed.body, 10);
    const modelVisuals = parsed.context.visuals;
    const relatedVisuals = relevantVisuals(modelVisuals, question);
    const visuals = relatedVisuals.length > 0 && relatedVisuals.length >= Math.min(2, modelVisuals.length) ? relatedVisuals : fallbackVisuals(question, entities);
    return {
      body: parsed.body,
      entities,
      headline: editorialHeadline(parsed.context.headline, parsed.context.summary, question),
      summary: parsed.context.summary ?? fieldNote(parsed.body),
      whyThisMatters: parsed.context.whyThisMatters,
      todayILearned: parsed.context.todayILearned,
      sources: parsed.context.sources,
      visuals,
      followUps: parsed.context.next.length
        ? parsed.context.next.map((item) => item.question)
        : [...new Set(entities.slice(0, 4).map((entity) => entityAsk(entity)))],
    };
  }, [content, question]);

  return (
    <section className="editorial-dossier editorial-dossier--wide ink-bleed-in" aria-label={`HistoryVerse dossier for ${question}`}>
      <header className="border-b border-gold/30 bg-ink px-5 py-3 sm:px-9">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-5">
          <p className="museum-label">HistoryVerse · visual dossier / {String(folio).padStart(3, "0")}</p>
          <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-gold">Archive reading</span>
        </div>
      </header>

      <div className="editorial-dossier__body editorial-dossier__body--wide editorial-dossier__body--visual">
        <main className="editorial-paper editorial-paper--wide editorial-paper--visual">
          <AnswerVisuals cacheKey={`dossier-${folio}-${question}`} visuals={derived.visuals} subject={question} headline={derived.headline} />

          <section className="mt-5 border-y border-ink/15 py-4 sm:flex sm:items-start sm:justify-between sm:gap-8">
            <div className="max-w-3xl">
              <p className="museum-label text-bronze-deep">Research note</p>
              <p className="mt-1 font-serif text-lg leading-snug text-ink-2 sm:text-xl">{derived.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setResearchOpen((open) => !open)}
              aria-expanded={researchOpen}
              className="mt-4 inline-flex shrink-0 items-center gap-2 border border-bronze/45 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.15em] text-bronze-deep transition hover:border-bronze hover:bg-gold/10 sm:mt-0"
            >
              {researchOpen ? "Hide research notes" : "Open research notes"}
              <ChevronDown className={`h-3.5 w-3.5 transition ${researchOpen ? "rotate-180" : ""}`} />
            </button>
          </section>

          {researchOpen && (
            <div className="pt-7">
              <section className="grid gap-3 md:grid-cols-[1.2fr_0.8fr]">
                <div className="border-l-2 border-bronze bg-parchment-2/65 p-4">
                  <p className="museum-label text-bronze-deep">Why this matters</p>
                  <p className="mt-2 font-serif text-lg leading-snug text-ink-2">{derived.whyThisMatters ?? "The significance of this question becomes clearer when the evidence, context, and interpretation are read together."}</p>
                </div>
                <div className="border border-bronze/35 bg-ink p-4 text-parchment">
                  <p className="museum-label text-gold">Today I learned</p>
                  <p className="mt-2 font-serif text-lg leading-snug">{derived.todayILearned ?? "A historical answer becomes useful when it separates what the record shows from what remains uncertain."}</p>
                </div>
              </section>

              <div className="editorial-narrative editorial-narrative--wide mt-8">
                <HistoricalMarkdown sources={derived.sources}>{derived.body}</HistoricalMarkdown>
                <EvidenceCards sources={derived.sources} />
              </div>
              <FollowUps items={derived.followUps} onAsk={onAsk} disabled={disabled} />
            </div>
          )}
        </main>
      </div>
    </section>
  );
}
