import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import {
  GitBranch,
  BookOpen,
  Users,
  Scale,
  Clock,
  Landmark,
  Globe2,
  Telescope,
  Home,
  Library,
  FolderOpen,
  Search,
  Sparkles,
} from "lucide-react";

type Item = {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
  keywords?: string[];
};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (to: string, params?: Record<string, string>) => () => {
    setOpen(false);
    setQuery("");
    // navigate always accepts string path
    navigate({ to, search: params } as never);
  };

  const runSim = () => {
    setOpen(false);
    navigate({ to: "/simulate", search: { q: query } } as never);
    setQuery("");
  };
  const askExplorer = () => {
    setOpen(false);
    navigate({ to: "/explore", search: { q: query } } as never);
    setQuery("");
  };

  const nav: Item[] = [
    { id: "home", label: "Home", icon: Home, action: go("/home"), keywords: ["dashboard"] },
    { id: "projects", label: "Projects", icon: FolderOpen, action: go("/projects") },
    { id: "library", label: "Library — notes & bookmarks", icon: Library, action: go("/library") },
    { id: "simulate", label: "Alternate History Simulator", icon: GitBranch, action: go("/simulate"), keywords: ["what if", "counterfactual"] },
    { id: "explore", label: "Historical Explorer", icon: BookOpen, action: go("/explore") },
    { id: "figures", label: "Figure Interviews", icon: Users, action: go("/figures") },
    { id: "debate", label: "Historiographical Debate", icon: Scale, action: go("/debate") },
    { id: "timeline", label: "Timeline Explorer", icon: Clock, action: go("/timeline") },
    { id: "civilizations", label: "Civilization Builder", icon: Landmark, action: go("/civilizations") },
    { id: "nations", label: "Nation Simulator", icon: Globe2, action: go("/nations") },
    { id: "future", label: "Future Projection", icon: Telescope, action: go("/future") },
  ];

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-100"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-parchment border border-ink/15 rounded-sm shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={true} className="[&_[cmdk-input]]:outline-none">
          <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3">
            <Search className="h-4 w-4 text-ink-muted" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              autoFocus
              placeholder="Ask history a question, or jump to a mode…"
              className="flex-1 bg-transparent text-ink placeholder:text-ink-muted text-sm"
            />
            <kbd className="text-[10px] font-mono text-ink-muted border border-ink/15 rounded px-1.5 py-0.5">⌘K</kbd>
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            {query.trim().length > 3 && (
              <Command.Group heading="Ask HistoryVerse">
                <Command.Item
                  value={`__ask_sim_${query}`}
                  onSelect={runSim}
                  className="flex items-start gap-3 px-3 py-2.5 rounded-sm text-sm cursor-pointer aria-selected:bg-ink aria-selected:text-parchment"
                >
                  <Sparkles className="h-4 w-4 mt-0.5 text-bronze-deep" />
                  <div className="min-w-0">
                    <div>Simulate: <em className="font-serif italic">"{query}"</em></div>
                    <div className="text-[11px] opacity-70">Run as alternate-history scenario</div>
                  </div>
                </Command.Item>
                <Command.Item
                  value={`__ask_explore_${query}`}
                  onSelect={askExplorer}
                  className="flex items-start gap-3 px-3 py-2.5 rounded-sm text-sm cursor-pointer aria-selected:bg-ink aria-selected:text-parchment"
                >
                  <BookOpen className="h-4 w-4 mt-0.5 text-bronze-deep" />
                  <div className="min-w-0">
                    <div>Explore: <em className="font-serif italic">"{query}"</em></div>
                    <div className="text-[11px] opacity-70">Sourced historical answer</div>
                  </div>
                </Command.Item>
              </Command.Group>
            )}
            <Command.Empty className="text-sm text-ink-muted italic p-4">No results.</Command.Empty>
            <Command.Group heading="Navigate">
              {nav.map((n) => (
                <Command.Item
                  key={n.id}
                  value={`${n.label} ${(n.keywords ?? []).join(" ")}`}
                  onSelect={n.action}
                  className="flex items-center gap-3 px-3 py-2 rounded-sm text-sm cursor-pointer aria-selected:bg-ink aria-selected:text-parchment"
                >
                  <n.icon className="h-4 w-4" />
                  <span>{n.label}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
          <div className="border-t border-ink/10 px-3 py-2 flex items-center justify-between text-[10px] text-ink-muted">
            <span>↑↓ to navigate · ↵ to select · esc to close</span>
            <span>HistoryVerse AI</span>
          </div>
        </Command>
      </div>
    </div>
  );
}

export function CommandPaletteTrigger() {
  return (
    <button
      onClick={() => {
        // Dispatch ⌘K to open the palette
        const evt = new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true });
        window.dispatchEvent(evt);
      }}
      className="w-full flex items-center gap-2 rounded-sm border border-ink/15 bg-parchment/60 px-3 py-2 text-xs text-ink-muted hover:border-ink/30 hover:text-ink transition"
    >
      <Search className="h-3.5 w-3.5" />
      <span className="flex-1 text-left">Search or ask history…</span>
      <kbd className="font-mono text-[10px] border border-ink/15 rounded px-1 py-0.5">⌘K</kbd>
    </button>
  );
}
