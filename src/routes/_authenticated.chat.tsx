import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Sparkles, Plus, Trash2 } from "lucide-react";
import { apiFetch, API_BASE, getAccessToken } from "@/lib/api";

interface ChatSession {
  id: string;
  title: string;
  mode: "STUDENT" | "RESEARCH" | "EXPLORER";
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  createdAt?: string;
}

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({ meta: [{ title: "AI Historian — HistoryVersa" }] }),
  loader: async () => {
    if (typeof window === "undefined" || !getAccessToken()) return { items: [] };
    const { items } = await apiFetch<{ items: ChatSession[] }>("/api/chat/sessions");
    return { items };
  },
  component: ChatPage,
});

function ChatPage() {
  const initial = Route.useLoaderData();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ChatSession[]>(initial.items);
  const [activeId, setActiveId] = useState<string | null>(initial.items[0]?.id ?? null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadSession = useCallback(async (id: string) => {
    const r = await apiFetch<{ messages: ChatMessage[] }>(`/api/chat/sessions/${id}/messages`);
    setMessages(r.messages);
    setStreaming("");
  }, []);

  useEffect(() => {
    if (activeId) void loadSession(activeId);
    else setMessages([]);
  }, [activeId, loadSession]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  async function newSession() {
    const s = await apiFetch<ChatSession>("/api/chat/sessions", {
      method: "POST",
      body: JSON.stringify({ mode: "RESEARCH" }),
    });
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
  }

  async function deleteSession(id: string) {
    await apiFetch(`/api/chat/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  }

  async function send() {
    if (!input.trim() || busy) return;
    let sessionId = activeId;
    if (!sessionId) {
      const s = await apiFetch<ChatSession>("/api/chat/sessions", {
        method: "POST",
        body: JSON.stringify({ mode: "RESEARCH" }),
      });
      setSessions((prev) => [s, ...prev]);
      setActiveId(s.id);
      sessionId = s.id;
    }
    const content = input.trim();
    setInput("");
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: "USER", content }]);
    setBusy(true);
    setStreaming("");
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_BASE}/api/chat/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ content }),
      });
      if (!res.ok || !res.body) {
        setMessages((m) => [
          ...m,
          {
            id: `err-${Date.now()}`,
            role: "ASSISTANT",
            content: "The historian couldn't respond. Please try again.",
          },
        ]);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (payload === "[DONE]") break;
          try {
            const json = JSON.parse(payload) as { delta?: string; error?: string };
            if (json.delta) {
              acc += json.delta;
              setStreaming(acc);
            }
            if (json.error) acc += `\n\n_Stream error: ${json.error}_`;
          } catch {
            /* ignore */
          }
        }
      }
      if (acc.trim()) {
        setMessages((m) => [...m, { id: `a-${Date.now()}`, role: "ASSISTANT", content: acc }]);
      }
      setStreaming("");
      // Refresh session titles list
      const { items } = await apiFetch<{ items: ChatSession[] }>("/api/chat/sessions");
      setSessions(items);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex">
      {/* Session list */}
      <aside className="w-64 border-r border-white/5 hidden lg:flex flex-col">
        <div className="p-3">
          <button
            onClick={newSession}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-cream hover:bg-white/[0.06] transition"
          >
            <Plus className="h-3.5 w-3.5" /> New conversation
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
          {sessions.length === 0 && (
            <p className="px-3 py-6 text-[12.5px] text-gray-500">No conversations yet.</p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`group flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer text-[13px] ${
                s.id === activeId
                  ? "bg-white/[0.06] text-cream"
                  : "text-cream-dim hover:text-cream hover:bg-white/[0.03]"
              }`}
              onClick={() => setActiveId(s.id)}
            >
              <span className="truncate flex-1">{s.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  void deleteSession(s.id);
                }}
                className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-cream transition"
                aria-label="Delete conversation"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main chat */}
      <section className="flex-1 flex flex-col min-w-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-10 py-8">
          <div className="mx-auto max-w-3xl">
            {messages.length === 0 && !streaming ? (
              <EmptyChat onQuick={(q) => setInput(q)} />
            ) : (
              <div className="space-y-6">
                {messages.map((m) => (
                  <MessageBubble key={m.id} role={m.role} content={m.content} />
                ))}
                {streaming && <MessageBubble role="ASSISTANT" content={streaming} streaming />}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/5 px-4 md:px-10 py-4">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-surface-1 p-2 focus-within:border-white/20 transition-colors">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                placeholder="Ask about a civilization, event, figure, comparison…"
                className="flex-1 resize-none bg-transparent text-cream text-[14px] px-3 py-2 outline-none placeholder:text-gray-500 max-h-40"
              />
              <button
                onClick={() => void send()}
                disabled={!input.trim() || busy}
                className="grid place-items-center h-9 w-9 rounded-xl bg-primary text-black disabled:opacity-40 hover:bg-white transition"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-gray-500">
              The AI Historian can be wrong. Verify quotes, dates, and attributions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function MessageBubble({
  role,
  content,
  streaming,
}: {
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  streaming?: boolean;
}) {
  if (role === "USER") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary/10 border border-primary/20 px-4 py-2.5 text-[14px] text-cream whitespace-pre-wrap">
          {content}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <div className="grid place-items-center h-8 w-8 rounded-full border border-white/10 bg-white/[0.03] shrink-0">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
      </div>
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-surface-1 border border-white/10 px-4 py-3">
        <div className="prose prose-invert prose-sm max-w-none prose-headings:text-cream prose-strong:text-cream prose-a:text-primary text-[14px] leading-relaxed">
          <ReactMarkdown>{content || (streaming ? "…" : "")}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

function EmptyChat({ onQuick }: { onQuick: (q: string) => void }) {
  const suggestions = [
    "Compare the fall of the Western Roman and Han empires.",
    "Trace the diffusion of Buddhism from India to Japan.",
    "How did the Bronze Age collapse reshape the eastern Mediterranean?",
    "Summarize dynastic succession in Song China.",
  ];
  return (
    <div className="pt-10 md:pt-20 text-center">
      <div className="mx-auto grid place-items-center h-12 w-12 rounded-2xl border border-white/10 bg-white/[0.03]">
        <Sparkles className="h-5 w-5 text-primary" />
      </div>
      <h2 className="mt-6 text-[28px] tracking-tight font-extrabold text-cream">
        Ask the <span className="italic-serif text-primary font-normal">AI Historian</span>
      </h2>
      <p className="mt-2 text-sm text-gray-400 max-w-md mx-auto">
        Grounded answers with structured context. Ideal for comparisons, causal chains, and
        cross-era inquiry.
      </p>
      <div className="mt-8 grid sm:grid-cols-2 gap-2 max-w-2xl mx-auto text-left">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onQuick(s)}
            className="rounded-xl border border-white/10 bg-surface-1 px-4 py-3 text-[13px] text-cream-dim hover:text-cream hover:border-white/20 transition text-left"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
