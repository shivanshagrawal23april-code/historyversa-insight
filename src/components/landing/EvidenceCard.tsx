/**
 * EvidenceCard — the signature "not a chatbot" showpiece.
 * Renders a historian-grade answer with:
 *  · confidence band  · sources  · related people/places
 *  · a claim label (Fact / Interpretation / Projection)
 *
 * Content is illustrative and inline; the real component in /explore is
 * powered by AI + Supabase, and includes primary-source retrieval.
 */

import { BookOpen, MapPin, Users, ScrollText, Sparkles, ArrowUpRight } from "lucide-react";

type ClaimKind = "fact" | "interpretation" | "projection";

const kindStyle: Record<ClaimKind, string> = {
  fact:           "text-verdigris border-[#6B9E9A]/40 bg-[#6B9E9A]/10",
  interpretation: "text-gold      border-[#D4B26A]/40 bg-[#D4B26A]/10",
  projection:     "text-azure     border-[#7CA7D9]/40 bg-[#7CA7D9]/10",
};

export function EvidenceCard() {
  return (
    <div className="museum-card-elevated">
      {/* Terminal-style header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-slate-panel/60 bg-obsidian/40">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-ivory-soft">
            Query · Historical Explorer
          </span>
        </div>
        <span className="font-mono text-[10px] text-ivory-soft/60">response · 1.4s · 12 sources</span>
      </div>

      {/* Query */}
      <div className="px-6 pt-6 pb-4 border-b border-slate-panel/60">
        <p className="font-serif italic text-ivory-soft text-sm">You asked</p>
        <p className="font-serif text-2xl text-ivory mt-1">Why did the Bronze Age collapse?</p>
      </div>

      {/* Answer body */}
      <div className="px-6 py-6 space-y-5">
        <Claim kind="fact">
          Between roughly 1200 and 1150 BCE, nearly every major palace civilization
          of the eastern Mediterranean — Mycenaean Greece, Hittite Anatolia, Ugarit,
          the New Kingdom of Egypt at its edges — either collapsed or contracted
          sharply, and cities were burned across the Levant.
        </Claim>

        <Claim kind="interpretation" confidence={0.72}>
          The most defensible synthesis (Cline 2014; Knapp & Manning 2016) is a
          <em className="text-gold"> systems collapse</em> — a cascade of drought,
          earthquake swarms, migration of "Sea Peoples," internal revolt, and the
          brittleness of palace-centred redistributive economies — rather than any
          single cause.
        </Claim>

        <Claim kind="projection" confidence={0.35}>
          If the palatial states had held for another century, iron metallurgy would
          likely still have diffused (already underway in Anatolia), but literacy
          would have looked profoundly different: Linear B would probably not have
          been abandoned in favour of the alphabetic scripts we inherited.
        </Claim>

        {/* Related entities */}
        <div className="grid sm:grid-cols-3 gap-3 pt-4">
          <RelatedGroup icon={Users} label="People">
            Ramesses III · Suppiluliuma II · Merneptah
          </RelatedGroup>
          <RelatedGroup icon={MapPin} label="Places">
            Ugarit · Hattusa · Pylos · Thebes
          </RelatedGroup>
          <RelatedGroup icon={ScrollText} label="Primary sources">
            Medinet Habu reliefs · RS 18.147 letter · Papyrus Harris I
          </RelatedGroup>
        </div>
      </div>

      {/* Sources footer */}
      <div className="px-6 py-4 border-t border-slate-panel/60 bg-obsidian/30 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2 text-ivory-soft">
          <BookOpen className="h-3.5 w-3.5 text-gold" />
          <span>Cline · Knapp & Manning · Drews · Middleton</span>
        </div>
        <button className="font-mono uppercase tracking-widest text-gold inline-flex items-center gap-1.5 hover:text-ivory">
          View full brief <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function Claim({
  kind, confidence, children,
}: { kind: ClaimKind; confidence?: number; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_1fr] gap-4">
      <div className="flex flex-col items-start gap-2 pt-1">
        <span className={`text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 border rounded-[2px] ${kindStyle[kind]}`}>
          {kind}
        </span>
        {confidence !== undefined && <ConfidenceBar value={confidence} />}
      </div>
      <p className="text-[15px] text-ivory-soft leading-relaxed font-serif">{children}</p>
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div className="w-14" title={`Confidence ${pct}%`}>
      <div className="h-1 rounded-full bg-charcoal overflow-hidden">
        <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[9px] font-mono text-ivory-soft/70 mt-1 block">{pct}%</span>
    </div>
  );
}

function RelatedGroup({
  icon: Icon, label, children,
}: { icon: typeof Users; label: string; children: React.ReactNode }) {
  return (
    <div className="border border-slate-panel/60 rounded-sm p-3 bg-obsidian/30">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-gold">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <p className="text-[12px] text-ivory-soft mt-2 font-serif leading-snug">{children}</p>
    </div>
  );
}

// silence unused import warning; Sparkles reserved for future variants
void Sparkles;
