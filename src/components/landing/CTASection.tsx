import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

export function CTASection() {
  return (
    <section id="cta" className="relative py-32 md:py-40 border-t border-white/5">
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[780px] rounded-full blur-[140px] opacity-[0.16]"
             style={{ background: "radial-gradient(closest-side, #DEDBC8, transparent)" }} />
        <div className="absolute inset-0 noise-overlay" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-3xl px-6 text-center"
      >
        <div className="text-[11px] uppercase tracking-[0.22em] text-cream-dim">Get started</div>
        <h2 className="mt-5 text-[38px] md:text-[54px] leading-[1.02] tracking-[-0.02em] font-extrabold text-cream">
          Ready to explore history at <span className="italic-serif text-primary font-normal">research depth</span>?
        </h2>
        <p className="mt-5 text-[15.5px] md:text-[16.5px] leading-relaxed text-gray-400">
          Request a demo and see how HistoryVersa supports scholarship, education, and discovery across your institution.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href="mailto:demo@historyversa.com"
            className="group inline-flex items-center gap-2 rounded-full bg-primary text-black text-[14px] font-semibold px-6 py-3.5 hover:bg-white transition-colors"
          >
            Request a demo
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            href="#preview"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] text-cream text-[14px] px-6 py-3.5 hover:bg-white/[0.05] transition-colors"
          >
            See research workflow
          </a>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-[12.5px] text-gray-500">
          <Check className="h-3.5 w-3.5 text-primary" />
          No obligation. Built for institutions, educators, and serious explorers.
        </div>
      </motion.div>
    </section>
  );
}
