import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Loader2, Send, BookOpen, Plus } from "lucide-react";
import { sendChat, listThreads, getThread } from "@/lib/ai.functions";
import { getJourney } from "@/lib/journey.functions";
import { toast } from "sonner";
import { EngravedRule, Folio, ArchivalStamp } from "@/components/Ornaments";
import { ArchiveLoading } from "@/components/ArchiveLoading";
import { AskProvider, FollowUps, HistoricalMarkdown } from "@/components/HistoricalMarkdown";
import { AnswerVisuals } from "@/components/AnswerVisuals";
import { splitFollowUps } from "@/lib/followups";
import { parseAnswer } from "@/lib/answer-context";
import { ContextMapPanel, ContextTimeline } from "@/components/ContextPanels";
import { ConnectedStrip, JourneyPanel, NextDiscoveries } from "@/components/JourneyPanel";
import { EvidenceLedger } from "@/components/EvidenceLedger";

const OPENING_INQUIRIES = [
  "How did Rome become so powerful?",
  "What caused the fall of the Roman Empire?",
  "Why did the Maya cities collapse?",
  "How did the Mongols conquer so fast?",
];

const EXPLORER_LENSES = [
  { id: "reality", label: "Reality", note: "What happened — grounded in evidence", placeholder: "Ask what happened, why it happened, or who shaped it…" },
  { id: "debate", label: "Debate", note: "Where historians disagree", placeholder: "Put a historical claim or controversy to the evidence…" },
  { id: "what-if", label: "What if?", note: "Explore a constrained alternate path", placeholder: "Change one real turning point in history…" },
] as const;

type ExplorerLens = (typeof EXPLORER_LENSES)[number]["id"];


export const Route = createFileRoute("/_authenticated/explore")({
  head: () => ({ meta: [{ title: "Historical Explorer — HistoryVerse" }] }),
  component: () => <ChatInterface mode="explorer" title="Historical Explorer" eyebrow="Consult the archive" subtitlePlaceholder="Ask about any era, region, event, figure, or idea…" />,
});


export function ChatInterface({
  mode, title, eyebrow, subtitlePlaceholder, subjectField, initialSubject = "",
}: {
  mode: "explorer" | "figure" | "debate";
  title: string;
  eyebrow: string;
  subtitlePlaceholder: string;
  subjectField?: { label: string; placeholder: string };
  initialSubject?: string;
}) {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [subject, setSubject] = useState(initialSubject);

  const [input, setInput] = useState("");
  const [lens, setLens] = useState<ExplorerLens>("reality");
  const [answerDepth, setAnswerDepth] = useState<"quick" | "deep">("deep");
  const qc = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  const listFn = useServerFn(listThreads);
  const getFn = useServerFn(getThread);
  const sendFn = useServerFn(sendChat);
  const journeyFn = useServerFn(getJourney);

  const { data: threads = [] } = useQuery({ queryKey: ["threads", mode], queryFn: () => listFn({ data: { mode } }) });
  const { data: journey } = useQuery({ queryKey: ["journey"], queryFn: () => journeyFn({}) });
  const { data: current } = useQuery({
    queryKey: ["thread", threadId],
    queryFn: () => getFn({ data: { threadId: threadId! } }),
    enabled: !!threadId,
  });

  const send = useMutation({
    mutationFn: (msg: string) => sendFn({ data: { threadId, mode, experience: mode === "explorer" ? lens : undefined, subject: subject || undefined, message: msg, answerDepth } }),
    onSuccess: (res) => {
      setThreadId(res.threadId);
      qc.invalidateQueries({ queryKey: ["threads", mode] });
      qc.invalidateQueries({ queryKey: ["thread", res.threadId] });
      qc.invalidateQueries({ queryKey: ["journey"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });


  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [current?.messages, send.isPending]);

  function ask(q: string) {
    if (send.isPending) return;
    setInput("");
    send.mutate(q);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const msg = input.trim();
    if (!msg || send.isPending) return;
    setInput("");
    send.mutate(msg);
  }

  const activeLens = EXPLORER_LENSES.find((item) => item.id === lens)!;
  const inputPlaceholder = mode === "explorer" ? activeLens.placeholder : subtitlePlaceholder;


  return (
    <AskProvider onAsk={ask}>
    <div className="grid lg:grid-cols-[300px_1fr] min-h-screen">

      {/* Left index — "call slips" */}
      <aside className="border-r border-ink/10 bg-parchment-2/50 overflow-y-auto max-h-screen">
        <div className="p-6 border-b border-ink/10">
          <div className="flex items-center gap-2 text-bronze-deep">
            <BookOpen className="h-3.5 w-3.5" />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h1 className="serif-display text-3xl mt-2 leading-tight">{title}</h1>
          <EngravedRule className="mt-4 text-ink/30" />
        </div>

        <div className="p-6">
          {subjectField && (
            <div className="mb-5">
              <label className="eyebrow block mb-2">{subjectField.label}</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={subjectField.placeholder}
                className="w-full bg-parchment border-b border-ink/25 focus:border-bronze px-1 py-2 text-sm font-serif italic focus:outline-none"
              />
            </div>
          )}

          <button
            onClick={() => { setThreadId(null); }}
            className="w-full flex items-center justify-center gap-2 border border-ink/25 hover:border-bronze hover:bg-parchment-3/50 py-2.5 text-xs font-mono uppercase tracking-widest transition"
          >
            <Plus className="h-3 w-3" /> New inquiry
          </button>

          <div className="mt-7">
            <p className="eyebrow mb-3">Call slips · recent</p>
            {threads.length === 0 ? (
              <p className="text-xs italic text-ink-muted font-serif">No inquiries yet. Ask the archive anything.</p>
            ) : (
              <ul>
                {threads.map((t, i) => (
                  <li key={t.id} className="border-b border-ink/10">
                    <button
                      onClick={() => setThreadId(t.id)}
                      className={`w-full text-left px-2 py-3 transition ${threadId === t.id ? "bg-ink text-parchment" : "text-ink-soft hover:bg-parchment-3/40 hover:text-ink"}`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span className={`font-mono text-[10px] ${threadId === t.id ? "text-bronze" : "text-bronze-deep"}`}>
                          {String(i + 1).padStart(3, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-serif italic text-[14px] leading-snug line-clamp-2">{t.title}</div>
                          {t.subject && <div className={`text-[10px] mt-0.5 font-mono uppercase tracking-widest ${threadId === t.id ? "text-parchment/60" : "text-ink-muted"}`}>{t.subject}</div>}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <EngravedRule className="mt-7 text-ink/20" />
          <JourneyPanel journey={journey} onAsk={ask} />
        </div>
      </aside>


      {/* Right — the dispatch */}
      <div className="flex flex-col max-h-screen">
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!current || current.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-8 relative">
              <Folio n="i" section="An empty page" />
              <h2 className="serif-display text-5xl mt-6 max-w-2xl leading-[1.02] letterpress">
                {subtitlePlaceholder}
              </h2>
              <EngravedRule className="mt-8 max-w-xs text-ink/30" />
              <p className="mt-6 text-ink-muted max-w-lg font-serif italic">
                Every response is grounded in evidence, distinguishes fact from interpretation, and cites its sources.
              </p>
              {send.isPending ? (
                <div className="mt-8 w-full max-w-xl text-left">
                  <ArchiveLoading note="Opening the historical archive" />
                </div>
              ) : (
                <>
                  {mode === "explorer" && (
                    <>
                      <div className="mt-8 w-full max-w-xl">
                        <LensPicker
                          value={lens}
                          onChange={(next) => { setLens(next); setThreadId(null); }}
                        />
                      </div>
                      <div className="mt-5 w-full max-w-xl">
                        <FollowUps items={OPENING_INQUIRIES} onAsk={ask} />
                      </div>
                    </>
                  )}
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <ArchivalStamp rotate={-3}>Evidence-graded</ArchivalStamp>
                    <ArchivalStamp rotate={2} tone="crimson">Dissent noted</ArchivalStamp>
                  </div>
                </>
              )}
            </div>
          ) : (
            <AskProvider onAsk={ask}>
              <article className="max-w-5xl mx-auto px-6 md:px-10 py-12 space-y-10">
                <header className="border-b border-ink/15 pb-6">
                  <Folio n="001" section={`Dispatch · ${title.toLowerCase()}`} />
                  <h2 className="serif-display text-4xl mt-3 leading-[1.05]">{current.messages[0]?.content ?? title}</h2>
                </header>
                {current.messages.map((m, i) => {
                  const isLast = i === current.messages.length - 1;
                  if (m.role === "user") {
                    return i === 0 ? null : (
                      <div key={m.id} className="ink-bleed-in border-t border-ink/10 pt-6">
                        <p className="eyebrow mb-2">Follow-up · {String(i).padStart(2, "0")}</p>
                        <p className="font-serif italic text-2xl text-ink-2 leading-snug">"{m.content}"</p>
                      </div>
                    );
                  }
                  const { body: rawBody, context } = parseAnswer(m.content);
                  const { body, followUps } = splitFollowUps(rawBody);
                  const chips = context.next.length ? [] : followUps;
                  return (
                    <div key={m.id} className="ink-bleed-in relative pl-6 border-l-2 border-bronze/60">
                      <span className="absolute -left-[7px] top-2 h-3 w-3 rounded-full bg-bronze border-2 border-parchment" />
                      <div className="flex items-baseline justify-between gap-4 mb-3">
                        <p className="eyebrow">From the archivist</p>
                        {context.lens && (
                          <p className="font-mono text-[9.5px] uppercase tracking-widest text-bronze-deep">
                            Lens · {context.lens}
                          </p>
                        )}
                      </div>
                      <div className="min-w-0 space-y-8">
                        <HistoricalMarkdown>{body}</HistoricalMarkdown>
                        <EvidenceLedger sources={context.sources} assumptions={context.assumptions} />
                        <AnswerVisuals
                          cacheKey={m.id}
                          visuals={context.visuals}
                          subject={context.subject}
                          fallbackText={body}
                        />
                        <ContextTimeline entries={context.timeline} onAsk={ask} subject={context.subject} />
                        {context.map && (
                          <ContextMapPanel
                            places={context.map.places}
                            why={context.map.why}
                            span={context.map.span}
                            onAsk={ask}
                          />
                        )}
                        <ConnectedStrip ctx={context} onAsk={ask} />
                        {isLast && <NextDiscoveries ctx={context} onAsk={ask} disabled={send.isPending} />}
                      </div>
                      {isLast && chips.length > 0 && <FollowUps items={chips} onAsk={ask} disabled={send.isPending} />}
                    </div>
                  );

                })}
                {send.isPending && (
                  <div className="relative pl-6 border-l-2 border-bronze/60">
                    <p className="eyebrow mb-3">Enquiry in progress</p>
                    <ArchiveLoading note="Consulting the archive" compact />
                  </div>
                )}
              </article>
            </AskProvider>
          )}

        </div>

        <form onSubmit={submit} className="border-t border-ink/15 bg-parchment/90 backdrop-blur p-5">
          <div className="max-w-3xl mx-auto">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              {mode === "explorer" && (
                <LensPicker
                  value={lens}
                  onChange={(next) => { setLens(next); setThreadId(null); }}
                  compact
                />
              )}
              <DepthPicker value={answerDepth} onChange={setAnswerDepth} />
            </div>
            <div className="flex items-end gap-3 border border-ink/25 focus-within:border-bronze bg-parchment px-4 py-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-bronze-deep pb-1.5">Ask ›</span>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
                placeholder={inputPlaceholder}
                rows={2}
                className="flex-1 resize-none bg-transparent text-[15px] font-serif italic text-ink-2 focus:outline-none placeholder:text-ink-muted/60"
              />
              <button type="submit" disabled={!input.trim() || send.isPending} className="bg-ink text-parchment p-3 hover:bg-ink-2 disabled:opacity-40 transition">
                {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-2 text-[10px] font-mono uppercase tracking-widest text-ink-muted text-center">
              ↵ to send · ⇧↵ for a new line
            </p>
          </div>
        </form>
      </div>
    </div>
    </AskProvider>
  );

}

function DepthPicker({ value, onChange }: { value: "quick" | "deep"; onChange: (value: "quick" | "deep") => void }) {
  return (
    <div className="inline-flex items-center gap-1 border border-ink/20 bg-parchment px-1 py-1">
      <span className="px-2 font-mono text-[9px] uppercase tracking-widest text-ink-muted">Read</span>
      {(["quick", "deep"] as const).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-widest transition ${value === item ? "bg-ink text-parchment" : "text-ink-muted hover:text-ink"}`}
        >
          {item === "quick" ? "2 min" : "10 min dossier"}
        </button>
      ))}
    </div>
  );
}

function LensPicker({
  value,
  onChange,
  compact = false,
}: {
  value: ExplorerLens;
  onChange: (lens: ExplorerLens) => void;
  compact?: boolean;
}) {
  return (
    <div className={`grid grid-cols-3 border border-ink/20 bg-parchment ${compact ? "" : "max-w-xl"}`}>
      {EXPLORER_LENSES.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`px-3 py-3 text-left transition border-r last:border-r-0 border-ink/15 ${active ? "bg-ink text-parchment" : "hover:bg-parchment-3/60 text-ink-soft"}`}
          >
            <span className={`block font-mono text-[10px] uppercase tracking-widest ${active ? "text-bronze" : "text-bronze-deep"}`}>{item.label}</span>
            {!compact && <span className={`mt-1 block font-serif italic text-xs leading-snug ${active ? "text-parchment/75" : "text-ink-muted"}`}>{item.note}</span>}
          </button>
        );
      })}
    </div>
  );
}
