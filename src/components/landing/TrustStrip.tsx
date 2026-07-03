import { motion } from "framer-motion";

const items = [
  "Built for researchers",
  "Designed for institutions",
  "Multilingual",
  "Connected history graph",
  "Research-ready insights",
];

export function TrustStrip() {
  return (
    <section className="border-y border-white/5 bg-black">
      <div className="mx-auto max-w-7xl px-6 py-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        {items.map((t, i) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
            className="text-[11.5px] uppercase tracking-[0.22em] text-gray-500"
          >
            {t}
          </motion.span>
        ))}
      </div>
    </section>
  );
}
