import { motion } from "framer-motion";
import { Landmark } from "lucide-react";

const links = [
  { label: "Platform", href: "#platform" },
  { label: "Research", href: "#research" },
  { label: "Maps", href: "#preview" },
  { label: "Timelines", href: "#features" },
  { label: "Demo", href: "#cta" },
];

export function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(96%,980px)]"
    >
      <nav className="flex items-center justify-between gap-6 rounded-full border border-white/10 bg-black/60 backdrop-blur-xl px-4 md:px-6 py-2.5 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]">
        <a href="#" className="flex items-center gap-2 shrink-0">
          <span className="grid place-items-center h-7 w-7 rounded-full border border-white/10 bg-white/[0.03]">
            <Landmark className="h-3.5 w-3.5 text-cream" />
          </span>
          <span className="text-cream text-sm tracking-tight font-bold">
            History<span className="italic-serif text-primary">Versa</span>
          </span>
        </a>
        <ul className="hidden md:flex items-center gap-7 text-[13px]">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="text-cream-dim hover:text-cream transition-colors duration-200"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#cta"
          className="text-[12.5px] md:text-[13px] font-semibold rounded-full bg-primary text-black px-4 py-2 hover:bg-white transition-colors"
        >
          Request a demo
        </a>
      </nav>
    </motion.header>
  );
}
