import { createFileRoute, Outlet, redirect, Link, useLocation } from "@tanstack/react-router";
import { GitBranch, BookOpen, Users, Clock, Landmark, Globe2, Scale, Telescope, LogOut, Menu, X, Home, Library, FolderOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { BrandMark } from "@/components/BrandMark";
import { CommandPalette, CommandPaletteTrigger } from "@/components/CommandPalette";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
  },
  component: Shell,
});

const WORKSPACE = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/projects", label: "Projects", icon: FolderOpen },
  { to: "/library", label: "Library", icon: Library },
] as const;

const NAV = [
  { to: "/simulate", label: "Alternate History", icon: GitBranch, blurb: "Simulator" },
  { to: "/explore", label: "Historical Explorer", icon: BookOpen, blurb: "Chat historian" },
  { to: "/figures", label: "Figure Interviews", icon: Users, blurb: "Talk to figures" },
  { to: "/debate", label: "Historiographical Debate", icon: Scale, blurb: "Compare schools" },
  { to: "/timeline", label: "Timeline Explorer", icon: Clock, blurb: "Any era, any theme" },
  { to: "/civilizations", label: "Civilization Builder", icon: Landmark, blurb: "Simulate a civ" },
  { to: "/nations", label: "Nation Simulator", icon: Globe2, blurb: "Modern states" },
  { to: "/future", label: "Future Projection", icon: Telescope, blurb: "25–100 years ahead" },
] as const;

function Shell() {
  const { user } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <div className="min-h-screen bg-parchment text-ink relative">
      <div className="paper-grain absolute inset-0 pointer-events-none opacity-30" />
      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside className={`fixed md:sticky top-0 left-0 h-screen w-72 border-r border-ink/10 bg-parchment-2/70 backdrop-blur-sm z-40 flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
          <div className="p-5 border-b border-ink/10 flex items-center justify-between">
            <BrandMark />
            <button className="md:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            <div className="px-2 pb-3"><CommandPaletteTrigger /></div>
            <ul className="space-y-0.5 mb-4">
              {WORKSPACE.map(({ to, label, icon: Icon }) => {
                const active = loc.pathname === to;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition ${active ? "bg-ink text-parchment" : "text-ink-soft hover:bg-parchment-3/60 hover:text-ink"}`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.6} />
                      <span>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="eyebrow px-3 pt-2 pb-3">Modes of inquiry</p>
            <ul className="space-y-0.5">
              {NAV.map(({ to, label, icon: Icon, blurb }) => {
                const active = loc.pathname === to || loc.pathname.startsWith(to + "/");
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`flex items-start gap-3 rounded-sm px-3 py-2.5 transition ${active ? "bg-ink text-parchment" : "text-ink-soft hover:bg-parchment-3/60 hover:text-ink"}`}
                    >
                      <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.6} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{label}</div>
                        <div className={`text-[11px] ${active ? "text-parchment/60" : "text-ink-muted"}`}>{blurb}</div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="p-4 border-t border-ink/10">
            <div className="text-xs text-ink-muted truncate">{user?.email}</div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="mt-2 flex items-center gap-2 text-xs text-ink-soft hover:text-ink"
            ><LogOut className="h-3.5 w-3.5" /> Sign out</button>
          </div>
        </aside>

        {open && <div className="fixed inset-0 bg-ink/40 z-30 md:hidden" onClick={() => setOpen(false)} />}

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="md:hidden sticky top-0 z-20 bg-parchment/90 backdrop-blur border-b border-ink/10 px-4 h-14 flex items-center justify-between">
            <button onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
            <BrandMark />
            <div className="w-5" />
          </header>
          <main className="flex-1 min-w-0"><Outlet /></main>
        </div>
      </div>
      <CommandPalette />
    </div>
  );
}
