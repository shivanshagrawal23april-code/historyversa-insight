import type { ReactNode } from "react";

/** Engraved rule with a central diamond ornament. */
export function EngravedRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-ink/40 ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-current to-current/60" />
      <svg width="18" height="10" viewBox="0 0 18 10" className="text-bronze">
        <path d="M9 0 L14 5 L9 10 L4 5 Z" fill="currentColor" opacity="0.8" />
        <circle cx="9" cy="5" r="0.9" fill="#F4EEE1" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-current to-current/60" />
    </div>
  );
}

/** Folio number, like a page corner in a manuscript. */
export function Folio({ n, section }: { n: string | number; section?: string }) {
  return (
    <div className="inline-flex items-baseline gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-bronze-deep">
      <span>Folio {typeof n === "number" ? String(n).padStart(3, "0") : n}</span>
      {section && (
        <>
          <span className="text-ink/25">·</span>
          <span className="text-ink-muted">{section}</span>
        </>
      )}
    </div>
  );
}

/** Rotated archival stamp — evokes a museum accession mark. */
export function ArchivalStamp({
  children,
  rotate = -6,
  tone = "bronze",
  className = "",
}: {
  children: ReactNode;
  rotate?: number;
  tone?: "bronze" | "crimson" | "ink";
  className?: string;
}) {
  const color =
    tone === "crimson"
      ? "border-[#7A2E1F] text-[#7A2E1F]"
      : tone === "ink"
      ? "border-ink text-ink"
      : "border-bronze text-bronze-deep";
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] rounded-[2px] opacity-80 ${color} ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}

/** Marginalia — a handwritten note pinned in the margin of a spread. */
export function Marginalia({ children, side = "right" }: { children: ReactNode; side?: "left" | "right" }) {
  return (
    <aside
      className={`hidden lg:block absolute top-0 ${side === "right" ? "-right-56 lg:-right-64 border-l" : "-left-56 lg:-left-64 border-r"} border-ink/15 pl-5 pr-2 max-w-[220px] font-serif italic text-sm text-ink-muted leading-snug`}
      style={{ transform: `rotate(${side === "right" ? -0.4 : 0.4}deg)` }}
    >
      <span className="block text-[10px] not-italic font-mono uppercase tracking-widest text-bronze-deep mb-1">
        — marginalia
      </span>
      {children}
    </aside>
  );
}

/** Slowly rotating compass rose motif — a background flourish. */
export function CompassRose({ size = 220, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`compass-rotate ${className}`}
      aria-hidden
    >
      <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="0.6" fill="none" opacity="0.35" />
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth="0.4" fill="none" opacity="0.25" />
      <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="0.4" fill="none" opacity="0.2" />
      {Array.from({ length: 32 }).map((_, i) => {
        const a = (i / 32) * Math.PI * 2;
        const r = (v: number) => Number(v.toFixed(3));
        const x1 = r(100 + Math.cos(a) * 82);
        const y1 = r(100 + Math.sin(a) * 82);
        const x2 = r(100 + Math.cos(a) * (i % 4 === 0 ? 96 : 88));
        const y2 = r(100 + Math.sin(a) * (i % 4 === 0 ? 96 : 88));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 4 === 0 ? 0.6 : 0.3} opacity="0.5" />;
      })}

      {/* Cardinals */}
      <g fill="currentColor" opacity="0.7">
        <path d="M100 12 L104 100 L100 96 L96 100 Z" />
        <path d="M100 188 L104 100 L100 104 L96 100 Z" />
        <path d="M12 100 L100 104 L96 100 L100 96 Z" />
        <path d="M188 100 L100 104 L104 100 L100 96 Z" />
      </g>
      <circle cx="100" cy="100" r="3" fill="currentColor" />
    </svg>
  );
}

/** Wax seal — a small pressed emblem. */
export function WaxSeal({ initials = "HV" }: { initials?: string }) {
  return (
    <div className="relative inline-grid place-items-center h-14 w-14" aria-hidden>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 30%, #A6382A 0%, #7A2E1F 55%, #4A1A11 100%)",
          boxShadow: "inset -2px -3px 4px rgba(0,0,0,0.35), inset 2px 2px 3px rgba(255,200,180,0.15)",
        }}
      />
      <span className="relative font-serif italic text-parchment text-lg" style={{ textShadow: "0 1px 0 rgba(0,0,0,0.4)" }}>
        {initials}
      </span>
    </div>
  );
}
