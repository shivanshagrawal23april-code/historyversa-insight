import { createContext, useCallback, useContext, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { detectEntities, entityAsk, kindLabel, segmentText, type Entity } from "@/data/entity-index";
import type { ContextSource } from "@/lib/answer-context";

/** Lets nested entity mentions fire a new inquiry in the surrounding conversation. */
const AskContext = createContext<((q: string) => void) | null>(null);

export function AskProvider({ onAsk, children }: { onAsk: (q: string) => void; children: ReactNode }) {
  return <AskContext.Provider value={onAsk}>{children}</AskContext.Provider>;
}

export function useOpenEntity() {
  const navigate = useNavigate();
  const onAsk = useContext(AskContext);
  return useCallback(
    (e: Entity) => {
      if (e.exhibit) {
        void navigate({ to: "/civilizations/$slug", params: { slug: e.exhibit } });
        return;
      }
      if (e.figure) {
        void navigate({ to: "/figures", search: { f: e.figure } });
        return;
      }
      if (onAsk) onAsk(entityAsk(e));
      else void navigate({ to: "/explore" });
    },
    [navigate, onAsk],
  );
}

function EntityMention({ entity, children }: { entity: Entity; children: ReactNode }) {
  const open = useOpenEntity();
  return (
    <button
      type="button"
      onClick={() => open(entity)}
      title={`${kindLabel(entity.kind)} · ${entity.label} · ${entity.span}`}
      className="group/ent inline items-baseline text-left font-medium text-bronze-deep decoration-bronze/40 underline decoration-dotted underline-offset-[3px] hover:decoration-solid hover:text-ink transition"
    >
      {children}
      <ArrowUpRight className="inline h-3 w-3 ml-0.5 -translate-y-[1px] text-bronze opacity-60 group-hover/ent:opacity-100" />
    </button>
  );
}

/** Recursively make every text run inside rendered markdown entity-aware.
 * Grounded citation markers are injected server-side from Gemini grounding metadata,
 * so a click always opens the actual page returned by the research provider. */
function entityInteractive(text: string): ReactNode {
  const segs = segmentText(text);
  if (segs.length === 1 && !segs[0]!.entity) return text;
  return segs.map((part, i) =>
    part.entity ? (
      <EntityMention key={i} entity={part.entity}>{part.text}</EntityMention>
    ) : <span key={i}>{part.text}</span>,
  );
}

function interactive(children: ReactNode, sources: ContextSource[]): ReactNode {
  if (typeof children === "string") {
    return children.split(/(\[\[cite:\d+\]\])/g).map((part, index) => {
      const hit = part.match(/^\[\[cite:(\d+)\]\]$/);
      if (!hit) return <span key={index}>{entityInteractive(part)}</span>;
      const number = Number(hit[1]);
      const source = sources[number - 1];
      if (!source) return null;
      return (
        <a
          key={index}
          href={source.url}
          target="_blank"
          rel="noreferrer"
          title={source.title}
          aria-label={`Open source ${number}: ${source.title}`}
          className="mx-0.5 inline-flex min-w-4 items-center justify-center rounded-sm border border-bronze/35 bg-parchment-3 px-1 font-mono text-[10px] leading-4 text-bronze-deep no-underline transition hover:border-bronze hover:bg-gold/15"
        >[{number}]</a>
      );
    });
  }
  if (Array.isArray(children)) return children.map((child, index) => <span key={index}>{interactive(child, sources)}</span>);
  return children;
}

function markdownComponents(sources: ContextSource[]) {
  return {
    p: ({ children }: { children?: ReactNode }) => <p>{interactive(children, sources)}</p>,
    li: ({ children }: { children?: ReactNode }) => <li>{interactive(children, sources)}</li>,
    td: ({ children }: { children?: ReactNode }) => <td>{interactive(children, sources)}</td>,
    strong: ({ children }: { children?: ReactNode }) => <strong>{interactive(children, sources)}</strong>,
    em: ({ children }: { children?: ReactNode }) => <em>{interactive(children, sources)}</em>,
    h2: ({ children }: { children?: ReactNode }) => <h2>{interactive(children, sources)}</h2>,
    h3: ({ children }: { children?: ReactNode }) => <h3>{interactive(children, sources)}</h3>,
  };
}

export function HistoricalMarkdown({ children, sources = [] }: { children: string; sources?: ContextSource[] }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown components={markdownComponents(sources)}>{children}</ReactMarkdown>
    </div>
  );
}

/** Cinematic plate imagery for the subjects an answer is actually about. */
export function EntityPlates({ text, limit = 4 }: { text: string; limit?: number }) {
  const open = useOpenEntity();
  const found = detectEntities(text, 10).filter((e) => e.image).slice(0, limit);
  if (found.length === 0) return null;

  return (
    <aside className="not-prose">
      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-bronze-deep">Plates</p>
      <div className="mt-3 grid grid-cols-2 lg:grid-cols-1 gap-4">
        {found.map((e, i) => (
          <button
            key={e.id}
            type="button"
            onClick={() => open(e)}
            className="group block text-left"
          >
            <div className="relative overflow-hidden gilt-frame bg-obsidian">
              <img
                src={e.image}
                alt={`${e.label} — ${e.span}`}
                loading="lazy"
                className="w-full aspect-[4/3] lg:aspect-[4/5] object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.04] transition duration-700"
              />
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-obsidian to-transparent" />
              <span className="absolute top-3 right-3 font-mono text-[9px] tracking-[0.2em] text-gold/80">
                PL. {String(i + 1).padStart(2, "0")}
              </span>
              <div className="absolute bottom-0 inset-x-0 p-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-gold">{kindLabel(e.kind)}</p>
                <p className="font-serif text-lg leading-tight text-parchment">{e.label}</p>
                <p className="font-mono text-[9px] tracking-[0.18em] text-stone">{e.span}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}

/** One-click follow-up inquiries under an answer. */
export function FollowUps({ items, onAsk, disabled }: { items: string[]; onAsk: (q: string) => void; disabled?: boolean }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-8 border-t border-ink/15 pt-5">
      <div className="flex items-center gap-2 text-bronze-deep">
        <Sparkles className="h-3.5 w-3.5" />
        <p className="font-mono text-[10px] uppercase tracking-[0.28em]">Continue the inquiry</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {items.map((q) => (
          <button
            key={q}
            type="button"
            disabled={disabled}
            onClick={() => onAsk(q)}
            className="group inline-flex items-center gap-2 border border-ink/20 hover:border-bronze bg-parchment-2/60 hover:bg-parchment-3/70 px-4 py-2 text-left font-serif italic text-[15px] text-ink-2 disabled:opacity-40 transition"
          >
            {q}
            <ArrowUpRight className="h-3.5 w-3.5 text-bronze shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        ))}
      </div>
    </div>
  );
}
