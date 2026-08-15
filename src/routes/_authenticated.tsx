import { createFileRoute, Outlet, redirect, Link, useLocation } from "@tanstack/react-router";
import { GitBranch, BookOpen, Users, Clock, Landmark, Globe2, Scale, Telescope, LogOut, Menu, X, Home, Library, FolderOpen, Network, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { BrandMark } from "@/components/BrandMark";
import { CommandPalette, CommandPaletteTrigger } from "@/components/CommandPalette";
import { Ambience } from "@/components/Ambience";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
  },
  component: Shell,
});

const WORKSPACE = [
  { to: "/home", label: "The Reading Room", icon: Home, folio: "i" },
  { to: "/school", label: "School Learning Studio", icon: GraduationCap, folio: "ii" },
  { to: "/projects", label: "Projects", icon: FolderOpen, folio: "iii" },
  { to: "/library", label: "Library", icon: Library, folio: "iv" },
  { to: "/atlas", label: "Atlas & Graph", icon: Network, folio: "v" },
] as const;

const NAV = [
  { to: "/simulate", label: "Alternate History", icon: GitBranch, blurb: "The counterfactual laboratory" },
  { to: "/explore", label: "Historical Explorer", icon: BookOpen, blurb: "Consult the archive" },
  { to: "/figures", label: "Figure Interviews", icon: Users, blurb: "Voices from the past" },
  { to: "/debate", label: "Historiographical Debate", icon: Scale, blurb: "Where schools disagree" },
  { to: "/timeline", label: "Timeline Explorer", icon: Clock, blurb: "The chronicle unfurled" },
  { to: "/civilizations", label: "Civilization Builder", icon: Landmark, blurb: "Empires reimagined" },
  { to: "/nations", label: "Nation Simulator", icon: Globe2, blurb: "The modern state, altered" },
  { to: "/future", label: "Future Projection", icon: Telescope, blurb: "The century to come" },
] as const;

function Shell() {
  const { user } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <Ambience />
      <div className="relative z-10 flex min-h-screen">
        <aside className={`fixed md:sticky top-0 left-0 h-screen w-[300px] border-r border-ink/10 bg-parchment-2/60 backdrop-blur-[2px] z-40 flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
          <div className="p-5 border-b border-ink/10 flex items-center justify-between">
            <BrandMark />
            <button className="md:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
          </div>

          <div className="px-5 pt-5 pb-3">
            <p className="eyebrow">Index of contents</p>
            <p className="font-serif italic text-[13px] text-ink-muted mt-1 leading-snug">
              Turn to any chapter, or summon the archive with <kbd className="font-mono text-[10px] border border-ink/20 rounded px-1 py-0.5 ml-0.5">⌘K</kbd>.
            </p>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-4">
            <div className="px-2 pb-3"><CommandPaletteTrigger /></div>

            <ul className="mb-6">
              {WORKSPACE.map(({ to, label, icon: Icon, folio }) => {
                const active = loc.pathname === to;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`group flex items-center gap-3 px-3 py-2.5 border-b border-ink/8 transition ${active ? "bg-ink/95 text-parchment" : "text-ink-soft hover:bg-parchment-3/40 hover:text-ink"}`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-widest w-6 ${active ? "text-bronze" : "text-bronze-deep"}`}>{folio}</span>
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span className="font-serif text-[15px]">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="px-3 mb-2 flex items-center gap-3">
              <p className="eyebrow">Modes of inquiry</p>
              <span className="h-px flex-1 bg-ink/15" />
              <span className="font-mono text-[10px] text-bronze-deep">viii</span>
            </div>

            <ul>
              {NAV.map(({ to, label, icon: Icon, blurb }, i) => {
                const active = loc.pathname === to || loc.pathname.startsWith(to + "/");
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`group grid grid-cols-[24px_16px_1fr] items-start gap-3 px-3 py-2.5 border-b border-ink/8 transition ${active ? "bg-ink/95 text-parchment" : "text-ink-soft hover:bg-parchment-3/40 hover:text-ink"}`}
                    >
                      <span className={`font-mono text-[10px] mt-0.5 ${active ? "text-bronze" : "text-bronze-deep"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Icon className="h-3.5 w-3.5 mt-1" strokeWidth={1.6} />
                      <div className="min-w-0">
                        <div className="font-serif text-[15px] leading-tight">{label}</div>
                        <div className={`text-[11px] italic mt-0.5 font-serif ${active ? "text-parchment/60" : "text-ink-muted"}`}>{blurb}</div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="p-4 border-t border-ink/10 flex items-center gap-3">
            <div
              className="h-8 w-8 rounded-full shrink-0"
              style={{ background: "radial-gradient(circle at 30% 30%, #A6382A, #6B5325 70%, #3D2817)" }}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-serif italic text-ink truncate">{user?.email}</div>
              <button
                onClick={() => supabase.auth.signOut()}
                className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted hover:text-ink"
              ><LogOut className="h-3 w-3" /> Sign out of the archive</button>
            </div>
          </div>
        </aside>

        {open && <div className="fixed inset-0 bg-ink/40 z-30 md:hidden" onClick={() => setOpen(false)} />}

        <div className="flex-1 min-w-0 flex flex-col relative">
          <header className="md:hidden sticky top-0 z-20 bg-parchment/90 backdrop-blur border-b border-ink/10 px-4 h-14 flex items-center justify-between">
            <button onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
            <BrandMark compact />
            <div className="w-5" />
          </header>
          <main className="flex-1 min-w-0"><Outlet /></main>
        </div>
      </div>
      <CommandPalette />
    </div>
  );
}