import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, GitBranch, BookOpen, Users, Scale, Clock, Landmark, Globe2, Telescope, BookMarked, FolderOpen } from "lucide-react";
import { getHomeFeed } from "@/lib/workspace.functions";
import { CommandPaletteTrigger } from "@/components/CommandPalette";
import { useAuth } from "@/lib/auth";
import { EngravedRule, Folio, ArchivalStamp, CompassRose, WaxSeal } from "@/components/Ornaments";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "The Reading Room — HistoryVerse" }] }),
  component: Home,
});

const FEATURED = [
  { q: "What if the Ottoman Empire had industrialized before Britain?", mode: "simulate" },
  { q: "Compare the fall of Rome and the fall of the Han dynasty", mode: "explore" },
  { q: "Interview Hypatia of Alexandria on knowledge and power", mode: "figures" },
  { q: "Why did the Meiji Restoration succeed where the Qing reforms failed?", mode: "debate" },
];

const CIVS = [
  { name: "Rome",              era: "753 BCE – 476 CE",  accent: "The empire that shaped the West",     tone: "The Republic and its ruins" },
  { name: "Han China",         era: "202 BCE – 220 CE",  accent: "Paper, bureaucracy, silk",             tone: "The mandate reforged" },
  { name: "Abbasid Caliphate", era: "750 – 1258",         accent: "The House of Wisdom",                  tone: "Baghdad, city of translators" },
  { name: "Mongol Empire",     era: "1206 – 1368",        accent: "The largest contiguous empire",        tone: "Grass, hoof, and horizon" },
  { name: "Ming Dynasty",      era: "1368 – 1644",        accent: "The treasure fleets",                  tone: "Zheng He at anchor" },
  { name: "British Empire",    era: "1583 – 1997",        accent: "On which the sun never set",           tone: "The company & the crown" },
];

const MODES = [
  { to: "/simulate",      label: "Alternate History",    icon: GitBranch, roman: "I" },
  { to: "/explore",       label: "Historical Explorer",  icon: BookOpen,  roman: "II" },
  { to: "/figures",       label: "Figure Interviews",    icon: Users,     roman: "III" },
  { to: "/debate",        label: "Debate",               icon: Scale,     roman: "IV" },
  { to: "/timeline",      label: "Timeline",             icon: Clock,     roman: "V" },
  { to: "/civilizations", label: "Civilizations",        icon: Landmark,  roman: "VI" },
  { to: "/nations",       label: "Nations",              icon: Globe2,    roman: "VII" },
  { to: "/future",        label: "Future Projection",    icon: Telescope, roman: "VIII" },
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
  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "reader";
  const dateStr = new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen">
      {/* ═════════ MASTHEAD ═════════ */}
      <div className="relative border-b border-ink/15 overflow-hidden">
        <div className="absolute -top-16 -right-24 text-ink/8 pointer-events-none">
          <CompassRose size={520} />
        </div>
        <div className="max-w-6xl mx-auto px-6 md:px-12 pt-10 pb-14">
          {/* Periodical top bar */}
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.28em] text-bronze-deep">
            <span>Vol. I · No. {String(new Date().getDate()).padStart(2, "0")}</span>
            <span className="hidden sm:inline text-ink-muted">{dateStr}</span>
            <span>Price · One Curiosity</span>
          </div>
          <EngravedRule className="my-6" />

          {/* Masthead title */}
          <div className="text-center">
            <p className="eyebrow">The Reading Room · A daily bulletin from the archive</p>
            <h1 className="serif-display mt-4 text-[54px] md:text-[92px] leading-[0.94] letterpress">
              Good <em className="text-bronze-deep">morrow</em>,<br className="md:hidden" />
              <span className="whitespace-nowrap"> {displayName}.</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto font-serif italic text-[19px] text-ink-2">
              A question begins the inquiry. State it plainly, or wander the stacks.
            </p>
          </div>

          {/* Command bar as the centered "call number" */}
          <div className="mt-8 max-w-2xl mx-auto"><CommandPaletteTrigger /></div>

          {/* Stamps row */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <ArchivalStamp rotate={-4}>Evidence-graded</ArchivalStamp>
            <ArchivalStamp rotate={2} tone="crimson">Cited on demand</ArchivalStamp>
            <ArchivalStamp rotate={-2} tone="ink">Dissent noted</ArchivalStamp>
          </div>
        </div>
      </div>

      {/* ═════════ CONTINUE RESEARCH — editorial spread ═════════ */}
      {(data?.scenarios?.length ?? 0) > 0 && (
        <Chapter folio="002" section="Continue your inquiry" title="Where you left off">
          <div className="grid md:grid-cols-3 gap-0 border-y border-ink/15 divide-x divide-ink/15">
            {data!.scenarios.slice(0, 3).map((s, i) => (
              <Link
                key={s.id}
                to="/simulate"
                search={{ id: s.id } as never}
                className="group p-7 hover:bg-parchment-2/60 transition folio-corner"
              >
                <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-bronze-deep">
                  <GitBranch className="h-3 w-3" />
                  <span>Scenario · {String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="font-serif text-2xl mt-4 leading-snug line-clamp-3">{s.title}</h3>
                <p className="text-sm italic text-ink-muted mt-3 line-clamp-3 font-serif">{s.premise}</p>
                <div className="mt-6 pt-4 border-t border-ink/10 flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-ink-muted">
                    {new Date(s.created_at).toLocaleDateString("en", { day: "2-digit", month: "short" })}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-bronze-deep transition" />
                </div>
              </Link>
            ))}
          </div>
        </Chapter>
      )}

      {/* ═════════ TODAY IN HISTORY — full-bleed cinematic band ═════════ */}
      <Chapter folio="003" section="On this day" title="The archive at today's date" noPad>
        <Link
          to="/explore"
          search={{ q: today.prompt } as never}
          className="group relative block bg-ink text-parchment overflow-hidden"
        >
          <div className="absolute inset-0 paper-grain opacity-25" />
          <div
            className="absolute -bottom-24 -right-24 text-bronze/20"
            style={{ transform: "rotate(-8deg)" }}
          >
            <CompassRose size={380} />
          </div>
          <div className="relative max-w-5xl mx-auto px-8 md:px-14 py-16 md:py-24 grid md:grid-cols-[1fr_auto] items-end gap-10">
            <div>
              <p className="eyebrow text-bronze">Dispatch · {today.label}</p>
              <p className="mt-6 font-serif italic text-3xl md:text-5xl leading-[1.05] max-w-3xl">
                "{today.prompt}"
              </p>
              <p className="mt-8 inline-flex items-center gap-3 text-sm border-b border-bronze/60 pb-1 group-hover:border-bronze">
                Read the day's chronicle <ArrowUpRight className="h-4 w-4" />
              </p>
            </div>
            <WaxSeal />
          </div>
        </Link>
      </Chapter>

      {/* ═════════ FEATURED INQUIRIES — asymmetric editorial ═════════ */}
      <Chapter folio="004" section="Editors' desk" title="Featured inquiries">
        <div className="grid md:grid-cols-12 gap-8">
          {/* Feature */}
          <Link
            to={`/${FEATURED[0].mode}` as never}
            search={{ q: FEATURED[0].q } as never}
            className="md:col-span-7 group block border border-ink/15 bg-parchment relative overflow-hidden"
          >
            <div className="p-8 md:p-12">
              <ArchivalStamp className="absolute top-6 right-6" rotate={8} tone="crimson">Lead</ArchivalStamp>
              <p className="eyebrow">The counterfactual</p>
              <p className="serif-display mt-6 text-[38px] md:text-[54px] leading-[0.98]">
                "{FEATURED[0].q}"
              </p>
              <EngravedRule className="my-8" />
              <p className="text-sm text-ink-muted italic font-serif max-w-lg">
                A full scenario report awaits — with horizons of consequence, dissent notes, and a bibliography.
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-sm text-bronze-deep group-hover:text-ink">
                Enter the laboratory <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          {/* Column of three */}
          <ul className="md:col-span-5 flex flex-col">
            {FEATURED.slice(1).map((f, i) => (
              <li key={i} className="border-b last:border-none border-ink/15">
                <Link
                  to={`/${f.mode}` as never}
                  search={{ q: f.q } as never}
                  className="group block py-6"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-[10px] text-bronze-deep tracking-widest">
                      {String(i + 2).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted">{modeLabel(f.mode)}</p>
                      <p className="mt-2 font-serif italic text-[19px] leading-snug text-ink-2 group-hover:text-ink">
                        "{f.q}"
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-bronze-deep transition" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Chapter>

      {/* ═════════ CIVILIZATIONS — collectible covers ═════════ */}
      <Chapter folio="005" section="Chronicled empires" title="Explore civilizations">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {CIVS.map((c, i) => (
            <Link
              key={c.name}
              to="/explore"
              search={{ q: `Give me a rigorous overview of ${c.name}: origins, peak, decline, and enduring influence.` } as never}
              className="group relative"
            >
              {/* Book cover */}
              <div
                className="aspect-[3/4] border border-ink/25 bg-parchment-2 relative overflow-hidden transition-transform duration-500 group-hover:-translate-y-1"
                style={{
                  background: "linear-gradient(160deg, #EDE4D0 0%, #E4D9C0 55%, #D6C7A6 100%)",
                  boxShadow: "inset -6px 0 12px -8px rgba(26,22,17,0.35), inset 6px 0 4px -6px rgba(255,245,220,0.6)",
                }}
              >
                {/* embossed frame */}
                <div className="absolute inset-3 border border-bronze/40" />
                <div className="absolute inset-4 border border-bronze/20" />
                {/* cover contents */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
                  <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-bronze-deep">
                    Vol. {String(i + 1).padStart(2, "0")}
                  </p>
                  <div className="my-3 text-bronze-deep opacity-70">
                    <CompassRose size={64} />
                  </div>
                  <p className="serif-display text-2xl leading-tight text-ink">{c.name}</p>
                  <p className="font-mono text-[9px] text-bronze-deep mt-3">{c.era}</p>
                  <div className="rule-ornament text-ink/40 my-3 w-8 mx-auto" />
                  <p className="font-serif italic text-[13px] text-ink-muted leading-snug">{c.tone}</p>
                </div>
                {/* spine shadow */}
                <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-r from-ink/25 to-transparent" />
              </div>
              <p className="mt-3 text-[11px] italic text-ink-muted text-center font-serif">{c.accent}</p>
            </Link>
          ))}
        </div>
      </Chapter>

      {/* ═════════ MODES — index ═════════ */}
      <Chapter folio="006" section="Table of instruments" title="Modes of inquiry">
        <ul className="border-t border-ink/15">
          {MODES.map((m, i) => (
            <li key={m.to} className="border-b border-ink/15">
              <Link
                to={m.to}
                className="group grid grid-cols-[52px_28px_1fr_auto] items-center gap-4 py-5 hover:bg-parchment-2/50 px-2 transition"
              >
                <span className="font-mono text-[11px] tracking-widest text-bronze-deep">{m.roman}</span>
                <m.icon className="h-4 w-4 text-ink-soft" strokeWidth={1.4} />
                <span className="serif-display text-2xl text-ink group-hover:text-bronze-deep transition">{m.label}</span>
                <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-bronze-deep transition" />
              </Link>
            </li>
          ))}
        </ul>
      </Chapter>

      {/* ═════════ BOOKMARKS + PROJECTS ═════════ */}
      <div className="max-w-6xl mx-auto px-6 md:px-12 grid md:grid-cols-2 gap-12 py-16">
        <section>
          <Folio n="007" section="Marginalia" />
          <h2 className="serif-display text-3xl mt-3 mb-5">Your bookmarks</h2>
          {(data?.bookmarks?.length ?? 0) > 0 ? (
            <ul className="space-y-0">
              {data!.bookmarks.slice(0, 6).map((b) => (
                <li key={b.id} className="flex items-start gap-3 py-3 border-b border-ink/10">
                  <BookMarked className="h-3.5 w-3.5 text-bronze-deep shrink-0 mt-1.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[15px] truncate">{b.label}</p>
                    <p className="text-[10px] text-ink-muted uppercase tracking-widest font-mono">{b.kind}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-serif italic text-ink-muted">No margins written in yet.</p>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between">
            <div>
              <Folio n="008" section="Bound volumes" />
              <h2 className="serif-display text-3xl mt-3">Projects</h2>
            </div>
            <Link to="/projects" className="text-xs text-bronze-deep hover:text-ink border-b border-bronze/40 pb-0.5">
              View all
            </Link>
          </div>
          {(data?.projects?.length ?? 0) > 0 ? (
            <ul className="mt-5 space-y-0">
              {data!.projects.slice(0, 5).map((p) => (
                <li key={p.id} className="border-b border-ink/10">
                  <Link to="/projects" className="flex items-center gap-4 py-4 group">
                    <span className="text-xl">{p.cover_emoji ?? "📜"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-lg leading-tight truncate group-hover:text-bronze-deep">{p.title}</p>
                      <p className="text-[10px] font-mono uppercase tracking-widest text-ink-muted mt-1">
                        Last opened · {new Date(p.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted group-hover:text-bronze-deep transition" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Link to="/projects" className="mt-5 flex items-center gap-4 border border-dashed border-ink/25 p-6 hover:border-bronze hover:bg-parchment-2/40 transition">
              <FolderOpen className="h-5 w-5 text-bronze-deep" />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-lg">Bind your first volume</p>
                <p className="text-xs italic text-ink-muted mt-1 font-serif">Gather scenarios, threads, and notes under one research question.</p>
              </div>
            </Link>
          )}
        </section>
      </div>

      {/* ═════════ COLOPHON ═════════ */}
      <footer className="border-t border-ink/15">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-10 flex flex-col md:flex-row items-center gap-4 justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Colophon · Set in Cormorant Garamond & Inter · Est. MMXXVI
          </p>
          <p className="font-serif italic text-sm text-ink-muted">
            Press <kbd className="font-mono text-[10px] border border-ink/25 rounded px-1 py-0.5 mx-0.5">⌘K</kbd> to summon the archive from anywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}

function modeLabel(mode: string) {
  return mode === "simulate" ? "Simulator" : mode === "explore" ? "Explorer" : mode === "figures" ? "Figure" : "Debate";
}

function Chapter({
  folio, section, title, children, noPad = false,
}: { folio: string; section: string; title: string; children: React.ReactNode; noPad?: boolean }) {
  return (
    <section className={noPad ? "" : "max-w-6xl mx-auto px-6 md:px-12 py-16 md:py-20"}>
      {!noPad && (
        <div className="mb-10">
          <Folio n={folio} section={section} />
          <h2 className="serif-display text-4xl md:text-5xl mt-3 leading-[1.02]">{title}</h2>
          <EngravedRule className="mt-6 max-w-xs text-ink/30" />
        </div>
      )}
      {children}
    </section>
  );
}
