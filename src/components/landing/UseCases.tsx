import { motion } from "framer-motion";
import { SectionHeader } from "./ProductPreview";

const cases = [
  { n: "01", t: "Compare civilizations", d: "Set Rome against Han China, or Mesopotamia against the Indus Valley, across shared axes." },
  { n: "02", t: "Trace the rise and fall of empires", d: "Follow institutional, economic, and demographic arcs with linked evidence." },
  { n: "03", t: "Study battles and campaigns", d: "Reconstruct theatres of war with terrain, logistics, and command overlays." },
  { n: "04", t: "Explore rulers and dynasties", d: "Trace succession, reforms, and reign outcomes across centuries." },
  { n: "05", t: "Follow cultural and religious diffusion", d: "Map ideas, faiths, and technologies as they cross regions and eras." },
  { n: "06", t: "Connect events across centuries", d: "Draw explicit through-lines between distant events using the entity graph." },
];

export function UseCases() {
  return (
    <section id="research" className="relative py-28 md:py-36 border-t border-white/5">
      <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-[0.9fr_1.1fr] gap-14 lg:gap-20">
        <div className="lg:sticky lg:top-32 self-start">
          <SectionHeader
            eyebrow="For researchers"
            title={<>Built around real <span className="italic-serif text-primary">research workflows</span>.</>}
            subtitle="Every capability maps to a question historians actually ask — not a demo scenario."
          />
        </div>
        <ol className="relative border-l border-white/10">
          {cases.map((c, i) => (
            <motion.li
              key={c.n}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="relative pl-8 pb-10 last:pb-0"
            >
              <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-primary" />
              <div className="text-[11px] uppercase tracking-[0.2em] text-cream-dim">{c.n}</div>
              <h3 className="mt-2 text-[20px] md:text-[22px] tracking-tight text-cream">{c.t}</h3>
              <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-gray-400">{c.d}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
