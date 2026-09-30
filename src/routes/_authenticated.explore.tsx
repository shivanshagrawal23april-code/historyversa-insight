import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Send, BookOpen, Plus, ShieldCheck } from "lucide-react";
import { sendPitchChat } from "@/lib/pitch-chat.functions";
import { EngravedRule, Folio, ArchivalStamp } from "@/components/Ornaments";
import { ArchiveLoading } from "@/components/ArchiveLoading";
import { AskProvider } from "@/components/HistoricalMarkdown";
import { EditorialDossier } from "@/components/EditorialDossier";
import {
  activeConversation,
  deleteConversation,
  listConversations,
  newConversation,
  saveConversation,
  selectConversation,
  type ExplorerConversation,
} from "@/lib/explorer-conversations";

const OPENING_INQUIRIES = [
  "How did Rome become so powerful?",
  "What caused the fall of the Roman Empire?",
  "Why did the Maya cities collapse?",
  "How did the Mongols conquer so fast?",
];

const EXPLORER_LENSES = [
  {
    id: "reality",
    label: "Reality",
    note: "What happened — grounded in evidence",
    placeholder: "Ask what happened, why it happened, or who shaped it…",
  },
  {
    id: "debate",
    label: "Debate",
    note: "Where historians disagree",
    placeholder: "Put a historical claim or controversy to the evidence…",
  },
  {
    id: "what-if",
    label: "What if?",
    note: "Explore a constrained alternate path",
    placeholder: "Change one real turning point in history…",
  },
] as const;

type ExplorerLens = (typeof EXPLORER_LENSES)[number]["id"];
type LocalMessage = { id: string; role: "user" | "assistant"; content: string };

export const Route = createFileRoute("/_authenticated/explore")({
  head: () => ({ meta: [{ title: "Historical Explorer — HistoryVerse" }] }),
  component: SavedExplorer,
});

function SavedExplorer() {
  const [current, setCurrent] = useState<ExplorerConversation | null>(null);
  const [conversations, setConversations] = useState<ExplorerConversation[]>([]);
  const [storageError, setStorageError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    try {
      setConversations(listConversations(window.localStorage));
      setCurrent(activeConversation(window.localStorage) ?? newConversation());
    } catch {
      setStorageError(
        "Browser storage is unavailable. This conversation will not survive a refresh.",
      );
      setCurrent(newConversation());
    }
    const refresh = () => {
      try {
        setConversations(listConversations(window.localStorage));
      } catch {
        /* Keep the in-memory list. */
      }
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const save = useCallback((conversation: ExplorerConversation) => {
    setConversations((previous) => [
      conversation,
      ...previous.filter((item) => item.id !== conversation.id),
    ]);
    try {
      saveConversation(window.localStorage, conversation);
      selectConversation(window.localStorage, conversation.id);
      setStorageError("");
    } catch {
      setStorageError(
        "Could not save the latest changes. Browser storage may be full or blocked. Keep this page open; delete an old conversation to free space, then try saving again.",
      );
    }
  }, []);

  function open(conversation: ExplorerConversation) {
    setCurrent(conversation);
    setHistoryOpen(false);
    setDeleteId(null);
    try {
      selectConversation(
        window.localStorage,
        conversation.messages.length ? conversation.id : null,
      );
    } catch {
      setStorageError("Could not remember the selected conversation in this browser.");
    }
  }

  function remove(id: string) {
    try {
      deleteConversation(window.localStorage, id);
      setConversations((previous) => previous.filter((item) => item.id !== id));
      setDeleteId(null);
      if (current?.id === id) open(newConversation());
    } catch {
      setStorageError("Could not delete this conversation. Browser storage is unavailable.");
    }
  }

  const visible = conversations.filter((item) =>
    item.title.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  );
  return (
    <>
      <section
        className="border-b border-ink/15 bg-parchment px-5 py-3"
        aria-label="Explorer conversation history"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setHistoryOpen((value) => !value)}
            aria-expanded={historyOpen}
            aria-controls="explorer-history"
            className="border border-ink/25 px-3 py-2 text-sm"
          >
            {historyOpen ? "Hide conversations" : "Saved conversations"} ({conversations.length})
          </button>
          <p className="text-xs text-ink-muted">
            Saved on this browser only · clearing browser data removes history
          </p>
        </div>
        {storageError && (
          <div role="alert" className="mt-3 border border-bronze p-3 text-sm">
            {storageError}
            <button
              type="button"
              className="ml-3 underline"
              onClick={() => {
                const latest = conversations.find((item) => item.id === current?.id);
                if (latest) save(latest);
              }}
            >
              Retry save
            </button>
          </div>
        )}
        {historyOpen && (
          <div id="explorer-history" className="mt-4">
            <label htmlFor="explorer-history-search" className="text-sm">
              Find a conversation
            </label>
            <input
              id="explorer-history-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="mt-1 w-full border border-ink/20 bg-parchment px-3 py-2"
              placeholder="Search by question…"
            />
            <ul className="mt-3 max-h-72 overflow-y-auto">
              {visible.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 border-b border-ink/10 py-3"
                >
                  <button
                    type="button"
                    aria-current={current?.id === item.id ? "true" : undefined}
                    className="min-w-0 flex-1 text-left"
                    onClick={() => open(item)}
                  >
                    <span className="block break-words font-serif">{item.title}</span>
                    <span className="text-xs text-ink-muted">
                      {new Date(item.updatedAt).toLocaleString()} ·{" "}
                      {item.messages.filter((message) => message.role === "user").length} questions
                      {current?.id === item.id ? " · Current" : ""}
                    </span>
                  </button>
                  {deleteId === item.id ? (
                    <div className="flex items-center gap-2 text-sm">
                      <span>Delete?</span>
                      <button type="button" className="underline" onClick={() => remove(item.id)}>
                        Confirm delete
                      </button>
                      <button type="button" className="underline" onClick={() => setDeleteId(null)}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      className="text-sm underline"
                      onClick={() => setDeleteId(item.id)}
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {!visible.length && (
              <p className="py-4 text-sm text-ink-muted">
                {conversations.length
                  ? "No matching conversations."
                  : "Your questions and answers will appear here automatically."}
              </p>
            )}
          </div>
        )}
      </section>
      {current ? (
        <ChatInterface
          key={current.id}
          mode="explorer"
          title="Historical Explorer"
          eyebrow="Consult the archive"
          subtitlePlaceholder="Ask about any era, region, event, figure, or idea…"
          initialConversation={current}
          onSaveConversation={save}
          onNewInquiry={() => open(newConversation())}
        />
      ) : (
        <p role="status" className="p-6">
          Loading saved conversations…
        </p>
      )}
    </>
  );
}

export function ChatInterface({
  mode,
  title,
  eyebrow,
  subtitlePlaceholder,
  subjectField,
  initialSubject = "",
  initialConversation,
  onSaveConversation,
  onNewInquiry,
}: {
  mode: "explorer" | "figure" | "debate";
  title: string;
  eyebrow: string;
  subtitlePlaceholder: string;
  subjectField?: { label: string; placeholder: string };
  initialSubject?: string;
  initialConversation?: ExplorerConversation;
  onSaveConversation?: (conversation: ExplorerConversation) => void;
  onNewInquiry?: () => void;
}) {
  const [subject, setSubject] = useState(initialSubject);
  const [input, setInput] = useState("");
  const [lens, setLens] = useState<ExplorerLens>(initialConversation?.lens ?? "reality");
  const [answerDepth, setAnswerDepth] = useState<"quick" | "deep">(
    initialConversation?.answerDepth ?? "deep",
  );
  const [messages, setMessages] = useState<LocalMessage[]>(initialConversation?.messages ?? []);
  const messagesRef = useRef(messages);
  const requestEpoch = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  function commitMessages(next: LocalMessage[]) {
    messagesRef.current = next;
    setMessages(next);
    if (initialConversation && onSaveConversation && next.length) {
      onSaveConversation({
        ...initialConversation,
        messages: next,
        title:
          next.find((message) => message.role === "user")?.content.slice(0, 120) ?? "New inquiry",
        updatedAt: new Date().toISOString(),
        lens,
        answerDepth,
      });
    }
  }
  const scrollRef = useRef<HTMLDivElement>(null);
  const sendFn = useServerFn(sendPitchChat);

  const send = useMutation({
    mutationFn: ({
      question,
      history,
    }: {
      question: string;
      history: Array<{ role: "user" | "assistant"; content: string }>;
      epoch: number;
    }) =>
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
    onSuccess: (res, variables) => {
      if (!mounted.current || variables.epoch !== requestEpoch.current) return;
      commitMessages([
        ...messagesRef.current,
        { id: crypto.randomUUID(), role: "assistant", content: res.reply },
      ]);
    },
    onError: (_error, variables) => {
      if (!mounted.current || variables.epoch !== requestEpoch.current) return;
      // Never surface raw infrastructure/database/API errors during the pitch.
      commitMessages([
        ...messagesRef.current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "I couldn't complete that answer just now. Please send the question once more — your conversation is still open.",
        },
      ]);
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, send.isPending]);

  function ask(question: string, retry = false) {
    const q = question.trim();
    if (!q || q.length > 4000 || send.isPending) return;
    const previous = retry ? messagesRef.current.slice(0, -1) : messagesRef.current;
    const history = previous
      .slice(-8)
      .map(({ role, content }) => ({ role, content: content.slice(0, 12000) }));
    setInput("");
    commitMessages([...previous, { id: crypto.randomUUID(), role: "user", content: q }]);
    send.mutate({ question: q, history, epoch: requestEpoch.current });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    ask(input);
  }

  function newInquiry() {
    requestEpoch.current++;
    send.reset();
    if (onNewInquiry) {
      onNewInquiry();
      return;
    }
    messagesRef.current = [];
    setMessages([]);
    setInput("");
  }

  const activeLens = EXPLORER_LENSES.find((item) => item.id === lens)!;
  const inputPlaceholder = mode === "explorer" ? activeLens.placeholder : subtitlePlaceholder;
  const firstQuestion = messages.find((message) => message.role === "user")?.content;

  return (
    <AskProvider onAsk={ask}>
      <div
        className={
          messages.length === 0 ? "grid lg:grid-cols-[300px_1fr] min-h-screen" : "min-h-screen"
        }
      >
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
                  Answers run directly through the HistoryVerse AI engine. Login and chat-database
                  persistence cannot block this screen.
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
                  Ask naturally. HistoryVerse answers directly and separates evidence,
                  interpretation, and counterfactual reasoning.
                </p>
                {mode === "explorer" && (
                  <div className="mt-8 w-full max-w-xl">
                    <LensPicker value={lens} onChange={setLens} />
                  </div>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <ArchivalStamp rotate={-3}>Direct AI</ArchivalStamp>
                  <ArchivalStamp rotate={2} tone="crimson">
                    No login wall
                  </ArchivalStamp>
                </div>
              </div>
            ) : (
              <>
                <div className="dossier-toolbar">
                  <div>
                    <p className="museum-label">HistoryVerse visual archive</p>
                    <p className="mt-1 font-serif italic text-sm text-ink-muted">
                      A composed reading experience for this inquiry.
                    </p>
                  </div>
                  <button onClick={newInquiry} className="dossier-toolbar__button">
                    <Plus className="h-3.5 w-3.5" /> New inquiry
                  </button>
                </div>
                <article className="dossier-canvas">
                  {!send.isPending && messages.at(-1)?.role === "user" && (
                    <div role="status" className="border border-bronze/40 p-4 mb-4 text-sm">
                      <p className="font-serif break-words">{messages.at(-1)!.content}</p>
                      <p className="mt-2">
                        This question has no saved answer yet. Continue by retrying it.
                      </p>
                      <button
                        type="button"
                        onClick={() => ask(messages.at(-1)!.content, true)}
                        className="mt-2 underline"
                      >
                        Retry unanswered question
                      </button>
                    </div>
                  )}
                  {messages.map((message, index) => {
                    if (message.role === "user") return null;
                    const question =
                      messages
                        .slice(0, index)
                        .reverse()
                        .find((item) => item.role === "user")?.content ??
                      firstQuestion ??
                      title;
                    const folio = messages
                      .slice(0, index + 1)
                      .filter((item) => item.role === "assistant").length;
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
                      <p className="mt-3 font-serif text-2xl text-ink-2">
                        Consulting the historical record
                      </p>
                      <ArchiveLoading
                        note="Tracing evidence, places, people and consequences"
                        compact
                      />
                    </div>
                  )}
                </article>
              </>
            )}
          </div>

          <form
            onSubmit={submit}
            className="border-t border-ink/15 bg-parchment/90 backdrop-blur p-5"
          >
            <div className="max-w-3xl mx-auto">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                {mode === "explorer" && <LensPicker value={lens} onChange={setLens} compact />}
                <DepthPicker value={answerDepth} onChange={setAnswerDepth} />
              </div>
              <div className="flex items-end gap-3 border border-ink/25 focus-within:border-bronze bg-parchment px-4 py-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-bronze-deep pb-1.5">
                  Ask ›
                </span>
                <textarea
                  value={input}
                  aria-label="Your historical question"
                  maxLength={4000}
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
                <button
                  type="submit"
                  disabled={!input.trim() || send.isPending}
                  className="bg-ink text-parchment p-3 hover:bg-ink-2 disabled:opacity-40 transition"
                >
                  {send.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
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

function DepthPicker({
  value,
  onChange,
}: {
  value: "quick" | "deep";
  onChange: (value: "quick" | "deep") => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 border border-ink/20 bg-parchment px-1 py-1">
      <span className="px-2 font-mono text-[9px] uppercase tracking-widest text-ink-muted">
        Read
      </span>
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
    <div
      className={`grid grid-cols-3 border border-ink/20 bg-parchment ${compact ? "" : "max-w-xl"}`}
    >
      {EXPLORER_LENSES.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`px-3 py-3 text-left transition border-r last:border-r-0 border-ink/15 ${active ? "bg-ink text-parchment" : "hover:bg-parchment-3/60 text-ink-soft"}`}
          >
            <span
              className={`block font-mono text-[10px] uppercase tracking-widest ${active ? "text-bronze" : "text-bronze-deep"}`}
            >
              {item.label}
            </span>
            {!compact && (
              <span
                className={`mt-1 block font-serif italic text-xs leading-snug ${active ? "text-parchment/75" : "text-ink-muted"}`}
              >
                {item.note}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
