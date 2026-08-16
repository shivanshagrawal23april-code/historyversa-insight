import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Loader2, Send, BookOpen, Plus, ShieldCheck } from "lucide-react";
import { sendPitchChat } from "@/lib/pitch-chat.functions";
import { EngravedRule, Folio, ArchivalStamp } from "@/components/Ornaments";
import { ArchiveLoading } from "@/components/ArchiveLoading";
import { AskProvider } from "@/components/HistoricalMarkdown";
import { EditorialDossier } from "@/components/EditorialDossier";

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
type LocalMessage = { id: string; role: "user" | "assistant"; content: string };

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
  const [subject, setSubject] = useState(initialSubject);
  const [input, setInput] = useState("");
  const [lens, setLens] = useState<ExplorerLens>("reality");
  const [answerDepth, setAnswerDepth] = useState<"quick" | "deep">("deep");
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sendFn = useServerFn(sendPitchChat);

  const send = useMutation({
    mutationFn: ({ question, history }: { question: string; history: Array<{ role: "user" | "assistant"; content: string }> }) =>
      sendFn({
        data: {
          mode,
          experience: mode === "explorer" ? lens : undefined,
          subject: subject || undefined,
          message: question,
          answerDepth,
          history,
        },
      }),
    onSuccess: (res) => {
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: res.reply }]);
    },
    onError: () => {
      // Never surface raw infrastructure/database/API errors during the pitch.
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "I couldn't complete that answer just now. Please send the question once more — your conversation is still open.",
        },
      ]);
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, send.isPending]);

  function ask(question: string) {
    const q = question.trim();
    if (!q || send.isPending) return;
    const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    setInput("");
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", content: q }]);
    send.mutate({ question: q, history });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    ask(input);
  }

  function newInquiry() {
    setMessages([]);
    setInput("");
  }

  const activeLens = EXPLORER_LENSES.find((item) => item.id === lens)!;
  const inputPlaceholder = mode === "explorer" ? activeLens.placeholder : subtitlePlaceholder;
  const firstQuestion = messages.find((message) => message.role === "user")?.content;

  return (
    <AskProvider onAsk={ask}>
      <div className={messages.length === 0 ? "grid lg:grid-cols-[300px_1fr] min-h-screen" : "min-h-screen"}>
        {messages.length === 0 && (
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
              onClick={newInquiry}
              className="w-full flex items-center justify-center gap-2 border border-ink/25 hover:border-bronze hover:bg-parchment-3/50 py-2.5 text-xs font-mono uppercase tracking-widest transition"
            >
              <Plus className="h-3 w-3" /> New inquiry
            </button>

            <div className="mt-7 border border-ink/15 bg-parchment px-4 py-4">
              <div className="flex items-center gap-2 text-bronze-deep">
                <ShieldCheck className="h-4 w-4" />
                <p className="eyebrow">Pitch reliability mode</p>
              </div>
              <p className="mt-2 text-xs font-serif italic text-ink-muted leading-relaxed">
                Answers run directly through the HistoryVerse AI engine. Login and chat-database persistence cannot block this screen.
              </p>
            </div>

            {mode === "explorer" && (
              <div className="mt-7">
                <p className="eyebrow mb-3">Suggested inquiries</p>
                <div className="space-y-2">
                  {OPENING_INQUIRIES.map((question) => (
                    <button
                      key={question}
                      onClick={() => ask(question)}
                      disabled={send.isPending}
                      className="w-full text-left border-b border-ink/10 py-2 font-serif italic text-sm text-ink-soft hover:text-bronze-deep disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <EngravedRule className="mt-7 text-ink/20" />
            <p className="mt-4 text-[10px] font-mono uppercase tracking-widest text-ink-muted">
              Live session · no sign-in required
            </p>
          </div>
        </aside>
        )}

        <div className="flex flex-col max-h-screen">
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-8 relative">
                <Folio n="i" section="An empty page" />
                <h2 className="serif-display text-5xl mt-6 max-w-2xl leading-[1.02] letterpress">
                  {subtitlePlaceholder}
                </h2>
                <EngravedRule className="mt-8 max-w-xs text-ink/30" />
                <p className="mt-6 text-ink-muted max-w-lg font-serif italic">
                  Ask naturally. HistoryVerse answers directly and separates evidence, interpretation, and counterfactual reasoning.
                </p>
                {mode === "explorer" && (
                  <div className="mt-8 w-full max-w-xl">
                    <LensPicker value={lens} onChange={setLens} />
                  </div>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <ArchivalStamp rotate={-3}>Direct AI</ArchivalStamp>
                  <ArchivalStamp rotate={2} tone="crimson">No login wall</ArchivalStamp>
                </div>
              </div>
            ) : (
              <>
              <div className="dossier-toolbar">
                <div>
                  <p className="museum-label">HistoryVerse visual archive</p>
                  <p className="mt-1 font-serif italic text-sm text-ink-muted">A composed reading experience for this inquiry.</p>
                </div>
                <button onClick={newInquiry} className="dossier-toolbar__button">
                  <Plus className="h-3.5 w-3.5" /> New inquiry
                </button>
              </div>
              <article className="dossier-canvas">
                {messages.map((message, index) => {
                  if (message.role === "user") return null;
                  const question = messages.slice(0, index).reverse().find((item) => item.role === "user")?.content ?? firstQuestion ?? title;
                  const folio = messages.slice(0, index + 1).filter((item) => item.role === "assistant").length;
                  return (
                    <EditorialDossier
                      key={message.id}
                      content={message.content}
                      question={question}
                      folio={folio}
                      onAsk={ask}
                      disabled={send.isPending}
                    />
                  );
                })}

                {send.isPending && (
                  <div className="editorial-loading-frame">
                    <p className="museum-label">HistoryVerse archive</p>
                    <p className="mt-3 font-serif text-2xl text-ink-2">Consulting the historical record</p>
                    <ArchiveLoading note="Tracing evidence, places, people and consequences" compact />
                  </div>
                )}
              </article>
              </>
            )}
          </div>

          <form onSubmit={submit} className="border-t border-ink/15 bg-parchment/90 backdrop-blur p-5">
            <div className="max-w-3xl mx-auto">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                {mode === "explorer" && <LensPicker value={lens} onChange={setLens} compact />}
                <DepthPicker value={answerDepth} onChange={setAnswerDepth} />
              </div>
              <div className="flex items-end gap-3 border border-ink/25 focus-within:border-bronze bg-parchment px-4 py-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-bronze-deep pb-1.5">Ask ›</span>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      ask(input);
                    }
                  }}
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

function LensPicker({ value, onChange, compact = false }: { value: ExplorerLens; onChange: (lens: ExplorerLens) => void; compact?: boolean }) {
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
