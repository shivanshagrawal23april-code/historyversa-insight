import { motion } from "framer-motion";
import { Map, Clock3, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

const cards = [
  {
    icon: Map,
    label: "Atlas",
    title: "Interactive world map",
    body: "Overlay empires, trade routes, migrations, and battles across any century.",
    visual: <MapMini />,
  },
  {
    icon: Clock3,
    label: "Timeline",
    title: "Chronology explorer",
    body: "Move from prehistoric to modern eras. Filter by region, dynasty, or discipline.",
    visual: <TimelineMini />,
  },
  {
    icon: Sparkles,
    label: "Historian",
    title: "AI research chat",
    body: "Ask, compare, and cite. Grounded answers with visual and source context.",
    visual: <ChatMini />,
  },
];

export function ProductPreview() {
  return (
    <section id="preview" className="relative py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="Platform"
          title={<>One connected surface for <span className="italic-serif text-primary">historical inquiry</span>.</>}
          subtitle="Maps, timelines, and the AI historian share a single knowledge graph — every entity links to every other."
        />

        <div className="mt-16 grid md:grid-cols-3 gap-5">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative rounded-3xl border border-white/10 bg-surface-1 overflow-hidden hover:border-white/20 transition-colors"
            >
              <div className="aspect-[4/3] relative overflow-hidden border-b border-white/10 bg-black">
                <div className="absolute inset-0 bg-noise opacity-[0.05]" />
                {c.visual}
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-cream-dim">
                  <c.icon className="h-3.5 w-3.5" />
                  {c.label}
                </div>
                <h3 className="mt-3 text-lg text-cream tracking-tight">{c.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-gray-400">{c.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="text-[11px] uppercase tracking-[0.22em] text-cream-dim">{eyebrow}</div>
      <h2 className="mt-4 text-[34px] md:text-[44px] leading-[1.05] tracking-[-0.02em] font-extrabold text-cream">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-[15px] md:text-[16px] leading-relaxed text-gray-400">{subtitle}</p>}
    </div>
  );
}

function MapMini() {
  return (
    <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full">
      <defs>
        <radialGradient id="mg" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(222,219,200,0.18)" /><stop offset="100%" stopColor="transparent"/>
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#mg)" />
      <path d="M50,140 C90,100 150,110 180,140 C210,170 190,210 150,215 C100,220 40,190 50,140 Z"
            fill="rgba(222,219,200,0.07)" stroke="rgba(222,219,200,0.35)" strokeWidth="0.8" />
      <path d="M210,110 C270,90 340,115 355,160 C370,205 320,240 260,230 C215,222 195,160 210,110 Z"
            fill="rgba(222,219,200,0.05)" stroke="rgba(222,219,200,0.3)" strokeWidth="0.8" />
      <path d="M90,170 Q200,80 320,150" fill="none" stroke="#DEDBC8" strokeWidth="1" strokeDasharray="2 3" opacity="0.7"/>
      {[[100,165],[190,120],[275,150],[310,200]].map(([x,y],i)=>(
        <g key={i}><circle cx={x} cy={y} r="6" fill="rgba(222,219,200,0.15)" /><circle cx={x} cy={y} r="2.2" fill="#DEDBC8" /></g>
      ))}
    </svg>
  );
}

function TimelineMini() {
  const events = [
    { x: 12, l: "−3000" }, { x: 28, l: "−500" }, { x: 46, l: "476" },
    { x: 62, l: "1215" }, { x: 78, l: "1789" }, { x: 92, l: "1945" },
  ];
  return (
    <div className="absolute inset-0 p-6 flex flex-col justify-center">
      <div className="relative h-[2px] bg-white/10">
        <div className="absolute left-0 top-0 h-full w-[70%] bg-gradient-to-r from-primary/20 via-primary to-primary/30" />
        {events.map((e, i) => (
          <div key={i} className="absolute -top-1.5" style={{ left: `${e.x}%` }}>
            <span className="block h-4 w-[2px] bg-primary/80" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between text-[10px] text-gray-500">
        {events.map((e) => <span key={e.l}>{e.l}</span>)}
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2">
        {["Antiquity","Medieval","Modern"].map((t) => (
          <div key={t} className="rounded-md border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-[11px] text-cream-dim">{t}</div>
        ))}
      </div>
    </div>
  );
}

function ChatMini() {
  return (
    <div className="absolute inset-0 p-5 flex flex-col justify-end gap-2.5">
      <div className="self-start max-w-[80%] rounded-2xl rounded-bl-sm bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-[12px] text-cream-dim">
        Compare Mongol and Roman logistical networks.
      </div>
      <div className="self-end max-w-[85%] rounded-2xl rounded-br-sm bg-primary/10 border border-primary/20 px-3.5 py-2.5 text-[12px] text-cream">
        Both scaled via <span className="italic-serif text-primary">postal relays</span> — Rome's cursus publicus and the Mongol yam. Divergence began with…
      </div>
      <div className="self-end flex gap-1.5">
        {["Cursus publicus", "Yam", "Silk Road"].map(t => (
          <span key={t} className="text-[10px] rounded-full border border-white/10 px-2 py-0.5 text-cream-dim">{t}</span>
        ))}
      </div>
    </div>
  );
}
