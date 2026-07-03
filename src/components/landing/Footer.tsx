import { Landmark } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="grid place-items-center h-6 w-6 rounded-full border border-white/10 bg-white/[0.03]">
            <Landmark className="h-3 w-3 text-cream" />
          </span>
          <span className="text-cream text-[13px] font-bold">
            History<span className="italic-serif text-primary">Versa</span>
          </span>
        </div>
        <p className="text-[12px] text-gray-500">
          © {new Date().getFullYear()} HistoryVersa · Historical intelligence for researchers.
        </p>
      </div>
    </footer>
  );
}
