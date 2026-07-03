import { motion } from "framer-motion";
import { Sparkles, Map, Clock3, Network, BookOpen, Globe } from "lucide-react";
import { SectionHeader } from "./ProductPreview";

const features = [
  { icon: Sparkles, title: "AI Historian", body: "Ask nuanced historical questions and receive grounded, cited answers with source context." },
  { icon: Map, title: "Interactive Maps", body: "Layer empires, trade routes, and migrations across any century with cartographic precision." },
  { icon: Clock3, title: "Historical Timelines", body: "Traverse prehistoric to modern eras, filtered by region, discipline, or civilization." },
  { icon: Network, title: "Connected Entities", body: "People, places, and events resolve into a live graph you can traverse and cite." },
  { icon: BookOpen, title: "Research Modes", body: "Switch between Student, Explorer, and Research modes tuned to your depth of inquiry." },
  { icon: Globe, title: "Multilingual Discovery", body: "Explore primary sources and interfaces across a growing set of world languages." },
];

export function Features() {
  return (
    <section id="features" className="relative py-28 md:py-36 border-t border-white/5">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          eyebrow="Capabilities"
          title={<>A research surface, <span className="italic-serif text-primary">not a chatbot</span>.</>}
          subtitle="Six interlocking capabilities designed with historians, archivists, and university faculty."
        />

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group relative rounded-2xl border border-white/10 bg-surface-1 p-6 md:p-7 hover:-translate-y-[3px] hover:border-white/20 transition-all duration-300"
            >
              <div className="grid place-items-center h-10 w-10 rounded-xl border border-white/10 bg-white/[0.03]">
                <f.icon className="h-4.5 w-4.5 text-cream" />
              </div>
              <h3 className="mt-5 text-[17px] text-cream tracking-tight">{f.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-gray-400">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
