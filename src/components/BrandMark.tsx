import { Link } from "@tanstack/react-router";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="16" cy="16" r="15" stroke="#1A1611" strokeWidth="1.2" />
        <circle cx="16" cy="16" r="11" stroke="#8B6F3E" strokeWidth="0.8" />
        <path d="M16 3 L16 29 M3 16 L29 16" stroke="#1A1611" strokeWidth="0.6" />
        <path d="M16 8 L18.5 15 L16 22 L13.5 15 Z" fill="#8B6F3E" />
        <circle cx="16" cy="16" r="1.5" fill="#1A1611" />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-[19px] text-ink tracking-tight">HistoryVerse</span>
          <span className="eyebrow text-[9px] mt-0.5">AI · est. MMXXVI</span>
        </div>
      )}
    </Link>
  );
}
