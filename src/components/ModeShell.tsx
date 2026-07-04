import { Link } from "@tanstack/react-router";
import { Sparkles, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function ModeShell({
  icon: Icon, eyebrow, title, blurb, examples, ctaTo = "/explore",
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: ReactNode;
  blurb: string;
  examples: string[];
  ctaTo?: string;
}) {
  return (
    <div className="max-w-4xl mx-auto px-6 md:px-12 py-14 md:py-20">
      <div className="flex items-center gap-2 text-bronze-deep">
        <Icon className="h-4 w-4" strokeWidth={1.6} />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h1 className="serif-display text-5xl md:text-6xl mt-4 leading-[1.02]">{title}</h1>
      <p className="mt-6 text-lg text-ink-soft max-w-2xl leading-relaxed">{blurb}</p>

      <div className="mt-10 border-t border-ink/15 pt-8">
        <p className="eyebrow mb-4">Ways to begin</p>
        <ul className="space-y-3">
          {examples.map((ex, i) => (
            <li key={i}>
              <Link to={ctaTo} className="group flex items-baseline gap-4 py-3 border-b border-ink/10 hover:bg-parchment-2/50 -mx-3 px-3 rounded-sm transition">
                <span className="font-mono text-xs text-bronze-deep">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-serif italic text-xl text-ink-2 group-hover:text-ink flex-1">{ex}</span>
                <Sparkles className="h-3.5 w-3.5 text-bronze opacity-0 group-hover:opacity-100 transition" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 bg-parchment-2/60 border border-ink/10 rounded-sm p-6">
        <p className="eyebrow mb-2">Dedicated interface — coming soon</p>
        <p className="text-sm text-ink-muted leading-relaxed">
          A purpose-built visual surface for this mode is in preparation. In the meantime, the Historical Explorer answers these questions in full detail, with sources and structured analysis.
        </p>
      </div>
    </div>
  );
}
