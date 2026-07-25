import { Link } from "@tanstack/react-router";

/**
 * HistoryVerse mark — a compass rose set inside a museum coin.
 * Renders correctly on dark obsidian backgrounds.
 */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3 group">
      <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden className="shrink-0">
        {/* outer coin ring */}
        <circle cx="20" cy="20" r="19" stroke="#D4B26A" strokeWidth="0.9" opacity="0.9" />
        <circle cx="20" cy="20" r="16" stroke="#D4B26A" strokeWidth="0.4" opacity="0.55" />
        {/* compass ticks */}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const x1 = 20 + Math.cos(a) * 16;
          const y1 = 20 + Math.sin(a) * 16;
          const x2 = 20 + Math.cos(a) * (i % 4 === 0 ? 18.5 : 17.2);
          const y2 = 20 + Math.sin(a) * (i % 4 === 0 ? 18.5 : 17.2);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#D4B26A"
              strokeWidth={i % 4 === 0 ? 0.7 : 0.35}
              opacity={i % 4 === 0 ? 0.9 : 0.55}
            />
          );
        })}
        {/* four-point rose */}
        <path d="M20 6 L22.4 20 L20 34 L17.6 20 Z" fill="#D4B26A" />
        <path d="M6 20 L20 22.4 L34 20 L20 17.6 Z" fill="#F4EEE1" opacity="0.85" />
        <circle cx="20" cy="20" r="1.6" fill="#08090C" stroke="#D4B26A" strokeWidth="0.6" />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-[20px] text-ivory tracking-tight">HistoryVerse</span>
          <span className="eyebrow text-[9px] mt-1 tracking-[0.28em]">Historical Intelligence</span>
        </div>
      )}
    </Link>
  );
}
