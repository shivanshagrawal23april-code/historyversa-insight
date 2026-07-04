import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Loader2, Send, BookOpen, Plus } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { sendChat, listThreads, getThread } from "@/lib/ai.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/explore")({
  head: () => ({ meta: [{ title: "Historical Explorer — HistoryVerse AI" }] }),
  component: () => <ChatInterface mode="explorer" title="Historical Explorer" eyebrow="Ask the archive" subtitlePlaceholder="Ask about any era, region, event, figure, or idea…" />,
});

export function ChatInterface({
  mode, title, eyebrow, subtitlePlaceholder, subjectField,
}: {
  mode: "explorer" | "figure" | "debate";
  title: string;
  eyebrow: string;
  subtitlePlaceholder: string;
  subjectField?: { label: string; placeholder: string };
}) {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [input, setInput] = useState("");
  const qc = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);

  const listFn = useServerFn(listThreads);
  const getFn = useServerFn(getThread);
  const sendFn = useServerFn(sendChat);

  const { data: threads = [] } = useQuery({ queryKey: ["threads", mode], queryFn: () => listFn({ data: { mode } }) });
  const { data: current } = useQuery({
    queryKey: ["thread", threadId],
    queryFn: () => getFn({ data: { threadId: threadId! } }),
    enabled: !!threadId,
  });

  const send = useMutation({
    mutationFn: (msg: string) => sendFn({ data: { threadId, mode, subject: subject || undefined, message: msg } }),
    onSuccess: (res) => {
      setThreadId(res.threadId);
      qc.invalidateQueries({ queryKey: ["threads", mode] });
      qc.invalidateQueries({ queryKey: ["thread", res.threadId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [current?.messages, send.isPending]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const msg = input.trim();
    if (!msg || send.isPending) return;
    setInput("");
    send.mutate(msg);
  }

  return (
    <div className="grid lg:grid-cols-[280px_1fr] min-h-screen">
      <aside className="border-r border-ink/10 bg-parchment-2/40 p-5 overflow-y-auto max-h-screen">
        <div className="flex items-center gap-2 text-bronze-deep">
          <BookOpen className="h-4 w-4" />
          <span className="eyebrow">{eyebrow}</span>
        </div>
        <h1 className="serif-display text-3xl mt-2">{title}</h1>

        {subjectField && (
          <div className="mt-5">
            <label className="eyebrow block mb-1.5">{subjectField.label}</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={subjectField.placeholder} className="w-full bg-parchment border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze" />
          </div>
        )}

        <button onClick={() => { setThreadId(null); }} className="mt-5 w-full flex items-center justify-center gap-2 border border-ink/20 hover:bg-parchment-3/50 rounded-sm py-2 text-sm">
          <Plus className="h-3.5 w-3.5" /> New inquiry
        </button>

        <div className="mt-6">
          <p className="eyebrow mb-2">Recent</p>
          {threads.length === 0 ? (
            <p className="text-xs italic text-ink-muted">No conversations yet.</p>
          ) : (
            <ul className="space-y-0.5">
              {threads.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => setThreadId(t.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-sm text-xs transition ${threadId === t.id ? "bg-ink text-parchment" : "text-ink-soft hover:bg-parchment-3/50 hover:text-ink"}`}
                  >
                    <div className="font-serif italic text-sm leading-snug line-clamp-2">{t.title}</div>
                    {t.subject && <div className={`text-[10px] mt-0.5 ${threadId === t.id ? "text-parchment/60" : "text-ink-muted"}`}>{t.subject}</div>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <div className="flex flex-col max-h-screen">
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!current || current.messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-8">
              <p className="eyebrow">Ask the historian</p>
              <h2 className="serif-display text-4xl mt-3 max-w-xl">{subtitlePlaceholder}</h2>
              <p className="mt-4 text-ink-muted max-w-md text-sm">Every answer is grounded in evidence, distinguishes fact from interpretation, and offers sources.</p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
              {current.messages.map((m) => (
                <div key={m.id} className={m.role === "user" ? "" : "border-l-2 border-bronze pl-5"}>
                  {m.role === "user" ? (
                    <div>
                      <p className="eyebrow mb-1">You asked</p>
                      <p className="font-serif italic text-xl text-ink-2 leading-snug">{m.content}</p>
                    </div>
                  ) : (
                    <div className="markdown-body"><ReactMarkdown>{m.content}</ReactMarkdown></div>
                  )}
                </div>
              ))}
              {send.isPending && (
                <div className="border-l-2 border-bronze pl-5 flex items-center gap-2 text-ink-muted text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" /> Consulting the archive…
                </div>
              )}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="border-t border-ink/10 bg-parchment/80 backdrop-blur p-4">
          <div className="max-w-3xl mx-auto flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
              placeholder={subtitlePlaceholder}
              rows={2}
              className="flex-1 resize-none bg-parchment border border-ink/20 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-bronze"
            />
            <button type="submit" disabled={!input.trim() || send.isPending} className="bg-ink text-parchment rounded-sm p-3 hover:bg-ink-2 disabled:opacity-40">
              {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
