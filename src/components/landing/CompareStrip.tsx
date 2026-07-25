/**
 * CompareStrip — side-by-side civilization comparison card for the landing
 * page. Illustrates the /civilizations comparison feature with real data
 * on Rome vs. Han China.
 */

type Metric = {
  key: string;
  label: string;
  left: number;    // 0..100 for the bar
  right: number;
  leftText: string;
  rightText: string;
};

const METRICS: Metric[] = [
  { key: "peak-pop",   label: "Peak population",      left: 78, right: 90,
    leftText: "≈ 70M (2nd c. CE)", rightText: "≈ 60M (2nd c. CE)" },
  { key: "peak-area",  label: "Peak territory",       left: 65, right: 62,
    leftText: "5.0M km² (117 CE)", rightText: "6.5M km² (100 CE)" },
  { key: "duration",   label: "Duration as unified",  left: 70, right: 85,
    leftText: "≈ 500 years",       rightText: "≈ 420 years" },
  { key: "army",       label: "Standing army",        left: 82, right: 75,
    leftText: "≈ 400,000 legionaries", rightText: "≈ 300,000 troops" },
  { key: "roads",      label: "Road network",         left: 90, right: 60,
    leftText: "≈ 400,000 km",      rightText: "≈ 35,000 km imperial highways" },
  { key: "capital",    label: "Capital population",   left: 88, right: 78,
    leftText: "Rome ≈ 1,000,000",  rightText: "Chang'an ≈ 400,000" },
];

export function CompareStrip() {
  return (
    <div className="museum-card p-8 md:p-12">
      <div className="flex items-baseline justify-between gap-6 flex-wrap">
        <div>
          <p className="eyebrow">Compare · a demonstration</p>
          <h3 className="serif-display text-3xl md:text-4xl text-ivory mt-2">
            <span className="text-gold">Roman Empire</span>
            <span className="text-ivory-soft/50 mx-3 text-2xl font-serif italic">versus</span>
            <span className="text-gold">Han Dynasty</span>
          </h3>
          <p className="text-ivory-soft mt-3 font-serif italic text-sm">
            Contemporaneous, comparable in scale, unaware of each other.
          </p>
        </div>
        <div className="text-[10px] font-mono uppercase tracking-widest text-ivory-soft/70 space-y-1">
          <p>Sources: Scheidel · Bang · Twitchett</p>
          <p>Confidence: <span className="text-gold">medium-high</span></p>
        </div>
      </div>

      <div className="mt-10 space-y-6">
        {METRICS.map((m) => (
          <div key={m.key} className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
            {/* left */}
            <div className="flex items-center gap-3 justify-end">
              <span className="text-[13px] text-ivory-soft text-right font-serif italic">{m.leftText}</span>
              <div className="w-32 h-1.5 rounded-full bg-charcoal overflow-hidden">
                <div
                  className="h-full rounded-full ml-auto"
                  style={{
                    width: `${m.left}%`,
                    background: "linear-gradient(90deg, transparent, #D4B26A)",
                  }}
                />
              </div>
            </div>
            {/* label */}
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-ivory-soft/70 whitespace-nowrap min-w-[130px] text-center">
              {m.label}
            </div>
            {/* right */}
            <div className="flex items-center gap-3">
              <div className="w-32 h-1.5 rounded-full bg-charcoal overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${m.right}%`,
                    background: "linear-gradient(90deg, #D4B26A, transparent)",
                  }}
                />
              </div>
              <span className="text-[13px] text-ivory-soft font-serif italic">{m.rightText}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 border-t border-slate-panel/60 pt-6 grid md:grid-cols-3 gap-6 text-sm">
        {[
          { h: "Where they align",  b: "Both projected roughly a quarter of humanity, built professional armies, and grafted local elites onto a metropolitan bureaucracy." },
          { h: "Where they differ", b: "Rome was a commercial-legal empire tied to slavery; Han China was an agrarian-bureaucratic order with civil service exam foundations." },
          { h: "How they ended",    b: "Both fragmented over the 3rd–5th centuries under pressures of plague, fiscal strain, and steppe migration — but the parallels are more suggestive than causal." },
        ].map((s) => (
          <div key={s.h}>
            <p className="eyebrow text-[9px]">{s.h}</p>
            <p className="text-ivory-soft mt-2 font-serif leading-relaxed">{s.b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
