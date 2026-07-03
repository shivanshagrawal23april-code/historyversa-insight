import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles, Globe2, Clock3, Network } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative pt-40 md:pt-44 pb-24 md:pb-32 overflow-hidden">
      {/* Ambient gradient */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full blur-[140px] opacity-[0.18]"
             style={{ background: "radial-gradient(closest-side, #DEDBC8, transparent)" }} />
        <div className="absolute inset-0 noise-overlay" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-16 lg:gap-10 items-center">
          {/* Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11.5px] uppercase tracking-[0.14em] text-cream-dim"
            >
              <Sparkles className="h-3 w-3" />
              Historical intelligence platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.05 }}
              className="mt-6 text-[44px] leading-[1.02] md:text-[64px] md:leading-[0.98] tracking-[-0.02em] font-extrabold text-cream"
            >
              Explore history with{" "}
              <span className="italic-serif font-normal text-primary">intelligence</span>
              <br className="hidden md:block" /> built for researchers.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.15 }}
              className="mt-6 max-w-xl text-[15.5px] md:text-[17px] leading-relaxed text-gray-400"
            >
              HistoryVersa helps scholars uncover patterns across civilizations, compare
              empires, and trace events through interactive maps, timelines, and an AI
              historian grounded in verifiable context.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease, delay: 0.25 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <a
                href="#cta"
                className="group inline-flex items-center gap-2 rounded-full bg-primary text-black text-[14px] font-semibold px-5 py-3 hover:bg-white transition-colors"
              >
                Request a demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#preview"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] text-cream text-[14px] px-5 py-3 hover:bg-white/[0.05] transition-colors"
              >
                <Play className="h-3.5 w-3.5" />
                Watch overview
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-10 flex items-center gap-6 text-[12px] text-cream-dim"
            >
              <div className="flex -space-x-2">
                {[0,1,2,3].map(i => (
                  <span key={i} className="h-6 w-6 rounded-full border border-black bg-gradient-to-br from-white/20 to-white/[0.02]" />
                ))}
              </div>
              <span>Trusted by researchers across 40+ institutions</span>
            </motion.div>
          </div>

          {/* Visual */}
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, ease }}
      className="relative aspect-[5/6] md:aspect-[4/5] w-full max-w-[560px] justify-self-end"
    >
      {/* Main panel */}
      <div className="absolute inset-0 rounded-[28px] border border-white/10 bg-surface-1 overflow-hidden shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="absolute inset-0 bg-noise opacity-[0.05]" />
        {/* Map grid */}
        <MapPanel />

        {/* Floating timeline card */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8, ease }}
          className="absolute left-5 bottom-5 right-5 rounded-2xl border border-white/10 bg-black/60 backdrop-blur-xl p-4"
        >
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-cream-dim">
            <Clock3 className="h-3 w-3" /> Timeline · Bronze Age → Modern
          </div>
          <div className="mt-3 h-1 rounded-full bg-white/10 relative overflow-hidden">
            <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-primary/30 via-primary to-primary/40" />
            {[15, 34, 52, 71, 88].map((p) => (
              <span key={p} className="absolute -top-1 h-3 w-[2px] bg-primary/70" style={{ left: `${p}%` }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10.5px] text-gray-500">
            <span>−3000</span><span>0</span><span>1000</span><span>1500</span><span>2000</span>
          </div>
        </motion.div>
      </div>

      {/* Floating chat card */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.65, duration: 0.8, ease }}
        className="absolute -right-3 md:-right-6 top-14 w-[62%] max-w-[280px] rounded-2xl border border-white/10 bg-surface-2/95 backdrop-blur-xl p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-cream-dim">
          <Sparkles className="h-3 w-3" /> AI Historian
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-cream">
          Compare the fall of the <span className="italic-serif text-primary">Western Roman</span> and{" "}
          <span className="italic-serif text-primary">Han</span> empires — economic vs. institutional causes.
        </p>
        <div className="mt-3 flex gap-1.5">
          {["Rome", "Han", "Trade", "Plague"].map((t) => (
            <span key={t} className="text-[10px] rounded-full border border-white/10 px-2 py-0.5 text-cream-dim">{t}</span>
          ))}
        </div>
      </motion.div>

      {/* Floating entity graph */}
      <motion.div
        initial={{ opacity: 0, x: -10, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8, ease }}
        className="absolute -left-3 md:-left-8 top-40 w-[46%] max-w-[210px] rounded-2xl border border-white/10 bg-surface-2/95 backdrop-blur-xl p-4"
      >
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-cream-dim">
          <Network className="h-3 w-3" /> Entity graph
        </div>
        <svg viewBox="0 0 160 100" className="mt-3 w-full h-auto">
          <g stroke="rgba(222,219,200,0.35)" strokeWidth="0.6">
            <line x1="30" y1="20" x2="80" y2="50" />
            <line x1="80" y1="50" x2="130" y2="25" />
            <line x1="80" y1="50" x2="55" y2="85" />
            <line x1="80" y1="50" x2="120" y2="80" />
          </g>
          {[[30,20],[80,50],[130,25],[55,85],[120,80]].map(([x,y],i) => (
            <circle key={i} cx={x} cy={y} r={i===1 ? 5 : 3} fill="#DEDBC8" />
          ))}
        </svg>
      </motion.div>
    </motion.div>
  );
}

function MapPanel() {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-cream-dim">
          <Globe2 className="h-3.5 w-3.5" /> Atlas · Late Antiquity
        </div>
        <div className="flex gap-1.5">
          {["#DEDBC8","#8a8871","#3a3a30"].map((c,i) => (
            <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
          ))}
        </div>
      </div>
      {/* stylized map */}
      <div className="absolute inset-0 pt-14 px-6 pb-40">
        <svg viewBox="0 0 400 320" className="w-full h-full">
          <defs>
            <radialGradient id="glow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="rgba(222,219,200,0.16)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <rect width="400" height="320" fill="url(#glow)" />
          {/* grid */}
          {Array.from({length: 12}).map((_,i) => (
            <line key={`v${i}`} x1={i*36} y1={0} x2={i*36} y2={320} stroke="rgba(255,255,255,0.04)" />
          ))}
          {Array.from({length: 10}).map((_,i) => (
            <line key={`h${i}`} x1={0} y1={i*36} x2={400} y2={i*36} stroke="rgba(255,255,255,0.04)" />
          ))}
          {/* continents (abstract) */}
          <path d="M40,120 C80,80 140,90 170,120 C200,150 180,190 140,200 C90,210 30,180 40,120 Z"
                fill="rgba(222,219,200,0.08)" stroke="rgba(222,219,200,0.35)" strokeWidth="0.8" />
          <path d="M200,90 C260,70 330,100 350,150 C370,200 320,240 260,230 C210,222 180,150 200,90 Z"
                fill="rgba(222,219,200,0.06)" stroke="rgba(222,219,200,0.3)" strokeWidth="0.8" />
          {/* trade routes */}
          <path d="M90,150 Q180,60 300,130" fill="none" stroke="#DEDBC8" strokeWidth="1" strokeDasharray="2 3" opacity="0.7"/>
          <path d="M120,190 Q220,240 320,180" fill="none" stroke="#DEDBC8" strokeWidth="1" strokeDasharray="2 3" opacity="0.5"/>
          {/* pins */}
          {[[95,150],[180,110],[260,140],[300,190],[145,190]].map(([x,y],i)=>(
            <g key={i}>
              <circle cx={x} cy={y} r="6" fill="rgba(222,219,200,0.15)" />
              <circle cx={x} cy={y} r="2.2" fill="#DEDBC8" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
