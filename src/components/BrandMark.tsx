import { Link } from "@tanstack/react-router";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3 group">
      <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden className="shrink-0">
        {/* outer ring */}
        <circle cx="20" cy="20" r="19" stroke="#1A1611" strokeWidth="1" />
        <circle cx="20" cy="20" r="16" stroke="#8B6F3E" strokeWidth="0.5" />
        {/* compass ticks */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const x1 = 20 + Math.cos(a) * 16;
          const y1 = 20 + Math.sin(a) * 16;
          const x2 = 20 + Math.cos(a) * (i % 4 === 0 ? 18.5 : 17.2);
          const y2 = 20 + Math.sin(a) * (i % 4 === 0 ? 18.5 : 17.2);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1A1611" strokeWidth={i % 4 === 0 ? 0.7 : 0.35} />;
        })}
        {/* four-point rose */}
        <path d="M20 6 L22.4 20 L20 34 L17.6 20 Z" fill="#8B6F3E" />
        <path d="M6 20 L20 22.4 L34 20 L20 17.6 Z" fill="#1A1611" opacity="0.85" />
        <circle cx="20" cy="20" r="1.6" fill="#F4EEE1" stroke="#1A1611" strokeWidth="0.6" />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-[20px] text-ink tracking-tight letterpress">HistoryVerse</span>
          <span className="eyebrow text-[9px] mt-1">The Archive · MMXXVI</span>
        </div>
      )}
    </Link>
  );
}
