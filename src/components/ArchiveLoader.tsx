import { useEffect, useState } from "react";

const LINES = [
  "Consulting the archive…",
  "Tracing the timeline…",
  "Mapping historical connections…",
  "Reconstructing the chronology…",
  "Opening the historical dossier…",
];

/** Contextual archival loading state — no spinner, real duration only. */
export function ArchiveLoader({ note }: { note?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => v + 1), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="py-8">
      <p className="museum-label">{note ?? "Archive"}</p>
      <p key={i} className="mt-3 font-serif italic text-2xl text-ink-2 rise-in">{LINES[i % LINES.length]}</p>
      <div className="mt-5 h-px w-full max-w-sm bg-ink/10 overflow-hidden">
        <span className="block h-px w-1/3 bg-bronze animate-[slide-in-right_1.6s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
