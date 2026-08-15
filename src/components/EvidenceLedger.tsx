import { ExternalLink, ShieldCheck } from "lucide-react";
import type { ContextAssumption, ContextSource } from "@/lib/answer-context";

const KIND_LABEL: Record<string, string> = {
  primary: "Primary source",
  archive: "Archive",
  museum: "Museum",
  book: "Book",
  paper: "Paper",
  dataset: "Dataset",
  reference: "Reference",
};

export function EvidenceLedger({ sources, assumptions }: { sources: ContextSource[]; assumptions: ContextAssumption[] }) {
  if (sources.length === 0 && assumptions.length === 0) return null;

  return (
    <section className="border-t border-ink/10 pt-7 space-y-7">
      {sources.length > 0 && (
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-bronze-deep" />
            <p className="eyebrow">Evidence ledger · open the exact source</p>
          </div>
          <ol className="mt-4 space-y-3">
            {sources.map((source, index) => (
              <li key={source.url} className="grid grid-cols-[24px_1fr] gap-3">
                <span className="font-mono text-[10px] text-bronze-deep pt-0.5">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-serif text-[15px] text-ink underline decoration-ink/20 underline-offset-4 hover:text-bronze-deep">
                    {source.title}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-ink-muted">
                    {[source.publisher, source.kind ? (KIND_LABEL[source.kind] ?? source.kind) : undefined].filter(Boolean).join(" · ")}
                  </p>
                  {source.supports && <p className="mt-1 font-serif text-[12.5px] leading-snug text-ink-muted">Supports: {source.supports}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {assumptions.length > 0 && (
        <div>
          <p className="eyebrow">Assumptions, uncertainty & interpretation</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {assumptions.map((item) => (
              <li key={item.label} className="border border-ink/10 bg-parchment-2/40 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-serif text-[14px] text-ink">{item.label}</p>
                  {item.confidence && <span className="font-mono text-[9px] uppercase tracking-widest text-bronze-deep">{item.confidence}</span>}
                </div>
                <p className="mt-1 font-serif text-[12.5px] leading-snug text-ink-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
