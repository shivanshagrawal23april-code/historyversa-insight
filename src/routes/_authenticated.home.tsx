import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, GitBranch, BookOpen, Users, Scale, Clock, Landmark, Globe2, Telescope, BookMarked, FolderOpen, Sparkles } from "lucide-react";
import { getHomeFeed } from "@/lib/workspace.functions";
import { CommandPaletteTrigger } from "@/components/CommandPalette";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home — HistoryVerse AI" }] }),
  component: Home,
});

const FEATURED = [
  { q: "What if the Ottoman Empire had industrialized before Britain?", mode: "simulate" },
  { q: "Compare the fall of Rome and the fall of the Han dynasty", mode: "explore" },
  { q: "Interview Hypatia of Alexandria on knowledge and power", mode: "figures" },
  { q: "Why did the Meiji Restoration succeed where the Qing reforms failed?", mode: "debate" },
  { q: "Simulate the Byzantine Empire surviving 1453", mode: "simulate" },
  { q: "The economics of the Silk Road, 200 BCE–1400 CE", mode: "explore" },
];

const CIVS = [
  { name: "Rome", emoji: "🏛️", era: "753 BCE – 476 CE", accent: "The empire that shaped the West" },
  { name: "Han China", emoji: "🐉", era: "202 BCE – 220 CE", accent: "Paper, bureaucracy, silk" },
  { name: "Abbasid Caliphate", emoji: "🕌", era: "750 – 1258", accent: "The House of Wisdom" },
  { name: "Mongol Empire", emoji: "🐎", era: "1206 – 1368", accent: "The largest contiguous empire" },
  { name: "Ming Dynasty", emoji: "⛵", era: "1368 – 1644", accent: "The treasure fleets" },
  { name: "British Empire", emoji: "⚓", era: "1583 – 1997", accent: "On which the sun never set" },
];

const MODES = [
  { to: "/simulate", label: "Alternate History", icon: GitBranch },
  { to: "/explore", label: "Historical Explorer", icon: BookOpen },
  { to: "/figures", label: "Figure Interviews", icon: Users },
  { to: "/debate", label: "Debate", icon: Scale },
  { to: "/timeline", label: "Timeline", icon: Clock },
  { to: "/civilizations", label: "Civilizations", icon: Landmark },
  { to: "/nations", label: "Nations", icon: Globe2 },
  { to: "/future", label: "Future", icon: Telescope },
];

function todayInHistory() {
  const now = new Date();
  const m = now.toLocaleString("en", { month: "long" });
  const d = now.getDate();
  return { label: `${m} ${d}`, prompt: `What happened on ${m} ${d} throughout history?` };
}

function Home() {
  const { user } = useAuth();
  const feed = useServerFn(getHomeFeed);
  const { data } = useQuery({ queryKey: ["home-feed"], queryFn: () => feed() });
  const today = todayInHistory();
  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "historian";

  return (
    <div className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 md:py-14">
        {/* Salutation */}
        <div>
          <p className="eyebrow">The archive · {new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="serif-display text-4xl md:text-6xl mt-4 leading-[1.02]">
            Welcome back, <em className="text-bronze-deep">{displayName}</em>.
          </h1>
          <p className="mt-4 text-ink-soft max-w-2xl">
            Ask anything of history, run a counterfactual, or continue your research.
          </p>
          <div className="mt-6 max-w-2xl"><CommandPaletteTrigger /></div>
        </div>

        {/* Modes strip */}
        <section className="mt-12">
          <p className="eyebrow mb-4">Modes of inquiry</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
            {MODES.map((m) => (
              <Link
                key={m.to}
                to={m.to}
                className="border border-ink/10 rounded-sm bg-parchment px-3 py-3 flex flex-col items-start gap-2 hover:border-bronze hover:bg-parchment-2 transition group"
              >
                <m.icon className="h-4 w-4 text-bronze-deep group-hover:scale-110 transition" strokeWidth={1.6} />
                <span className="text-[13px] leading-tight font-medium">{m.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Continue Research */}
        {(data?.scenarios?.length ?? 0) > 0 && (
          <Section title="Continue your research" hint="Recent simulations">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {data!.scenarios.map((s) => (
                <Link
                  key={s.id}
                  to="/simulate"
                  search={{ id: s.id } as never}
                  className="group border border-ink/10 rounded-sm bg-parchment p-5 hover:border-bronze transition block"
                >
                  <div className="flex items-center gap-2 text-[11px] text-bronze-deep">
                    <GitBranch className="h-3.5 w-3.5" />
                    <span className="uppercase tracking-wider">Scenario</span>
                    <span className="text-ink-muted ml-auto">{new Date(s.created_at).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-serif text-lg mt-3 leading-snug line-clamp-2">{s.title}</h3>
                  <p className="text-xs italic text-ink-muted mt-2 line-clamp-2">{s.premise}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs text-ink-soft group-hover:text-bronze-deep">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </Section>
        )}

        {/* Today in History */}
        <Section title="Today in history" hint={today.label}>
          <Link
            to="/explore"
            search={{ q: today.prompt } as never}
            className="block border border-ink/10 bg-ink text-parchment rounded-sm p-8 hover:bg-ink-2 transition"
          >
            <p className="eyebrow text-bronze">Explore the day</p>
            <p className="mt-3 font-serif italic text-2xl md:text-3xl">"{today.prompt}"</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm">Ask the historian <ArrowRight className="h-4 w-4" /></span>
          </Link>
        </Section>

        {/* Featured Simulations */}
        <Section title="Featured inquiries" hint="Curated by the editors">
          <div className="grid md:grid-cols-2 gap-3">
            {FEATURED.map((f, i) => (
              <Link
                key={i}
                to={`/${f.mode}` as never}
                search={{ q: f.q } as never}
                className="border border-ink/10 rounded-sm bg-parchment-2/40 p-5 hover:border-bronze hover:bg-parchment transition group"
              >
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-bronze-deep">
                  {f.mode === "simulate" && <><GitBranch className="h-3 w-3" /> Simulator</>}
                  {f.mode === "explore" && <><BookOpen className="h-3 w-3" /> Explorer</>}
                  {f.mode === "figures" && <><Users className="h-3 w-3" /> Figure</>}
                  {f.mode === "debate" && <><Scale className="h-3 w-3" /> Debate</>}
                </div>
                <p className="mt-3 font-serif italic text-lg leading-snug text-ink-2">"{f.q}"</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs text-ink-muted group-hover:text-bronze-deep">Launch <ArrowRight className="h-3 w-3" /></span>
              </Link>
            ))}
          </div>
        </Section>

        {/* Explore Civilizations */}
        <Section title="Explore civilizations" hint="Chronicled empires">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {CIVS.map((c) => (
              <Link
                key={c.name}
                to="/explore"
                search={{ q: `Give me a rigorous overview of ${c.name}: origins, peak, decline, and enduring influence.` } as never}
                className="border border-ink/10 rounded-sm bg-parchment p-4 hover:border-bronze transition block"
              >
                <div className="text-2xl">{c.emoji}</div>
                <p className="font-serif text-lg mt-2">{c.name}</p>
                <p className="font-mono text-[10px] text-bronze-deep mt-1">{c.era}</p>
                <p className="text-xs italic text-ink-muted mt-2">{c.accent}</p>
              </Link>
            ))}
          </div>
        </Section>

        {/* Bookmarks */}
        {(data?.bookmarks?.length ?? 0) > 0 && (
          <Section title="Your bookmarks">
            <div className="grid md:grid-cols-2 gap-2">
              {data!.bookmarks.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-start gap-3 border border-ink/10 rounded-sm bg-parchment p-3">
                  <BookMarked className="h-4 w-4 text-bronze-deep shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate">{b.label}</p>
                    <p className="text-[11px] text-ink-muted uppercase tracking-wider">{b.kind}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Projects */}
        <Section title="Projects" hint={<Link to="/projects" className="text-bronze-deep hover:underline text-xs">View all →</Link>}>
          {(data?.projects?.length ?? 0) > 0 ? (
            <div className="grid md:grid-cols-3 gap-2">
              {data!.projects.map((p) => (
                <Link key={p.id} to="/projects" className="border border-ink/10 rounded-sm bg-parchment p-4 hover:border-bronze transition block">
                  <div className="text-xl">{p.cover_emoji ?? "📜"}</div>
                  <p className="font-serif text-lg mt-2 line-clamp-1">{p.title}</p>
                  <p className="text-[10px] text-ink-muted mt-1">Updated {new Date(p.updated_at).toLocaleDateString()}</p>
                </Link>
              ))}
            </div>
          ) : (
            <Link to="/projects" className="flex items-center gap-3 border border-dashed border-ink/20 rounded-sm bg-parchment-2/40 p-6 hover:border-bronze transition">
              <FolderOpen className="h-5 w-5 text-bronze-deep" />
              <div>
                <p className="font-serif text-lg">Create your first project</p>
                <p className="text-xs text-ink-muted mt-1">Gather scenarios, threads, and notes under a single research question.</p>
              </div>
              <ArrowRight className="h-4 w-4 ml-auto text-ink-muted" />
            </Link>
          )}
        </Section>

        <div className="mt-16 border-t border-ink/10 pt-6 flex items-center gap-2 text-[11px] text-ink-muted">
          <Sparkles className="h-3 w-3 text-bronze-deep" />
          <span>Press <kbd className="font-mono text-[10px] border border-ink/15 rounded px-1">⌘K</kbd> anywhere to search or ask history a question.</span>
        </div>
      </div>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="serif-display text-2xl md:text-3xl">{title}</h2>
        {hint && <div className="text-xs text-ink-muted">{hint}</div>}
      </div>
      {children}
    </section>
  );
}
