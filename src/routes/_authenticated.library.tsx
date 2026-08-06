import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookMarked, StickyNote, Trash2, Plus, Loader2, FileText } from "lucide-react";
import { useState } from "react";
import { listNotes, listBookmarks, upsertNote, deleteNote, removeBookmark } from "@/lib/workspace.functions";
import { toast } from "sonner";
import { ArchiveLoading } from "@/components/ArchiveLoading";

export const Route = createFileRoute("/_authenticated/library")({
  head: () => ({ meta: [{ title: "Library — HistoryVerse AI" }] }),
  component: LibraryPage,
});

function LibraryPage() {
  const [tab, setTab] = useState<"notes" | "bookmarks">("notes");

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-10 md:py-14">
        <p className="eyebrow">The library</p>
        <h1 className="serif-display text-4xl md:text-5xl mt-3">Notes, bookmarks, exports</h1>
        <p className="text-ink-soft mt-3 max-w-2xl">Everything you've saved from the archive, in one place.</p>

        <div className="mt-8 border-b border-ink/15 flex gap-6">
          {(["notes", "bookmarks"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-3 text-sm uppercase tracking-wider ${tab === t ? "border-b-2 border-bronze text-ink" : "text-ink-muted hover:text-ink"}`}
            >
              {t === "notes" ? "Notes" : "Bookmarks"}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "notes" ? <NotesPanel /> : <BookmarksPanel />}
        </div>
      </div>
    </div>
  );
}

function NotesPanel() {
  const qc = useQueryClient();
  const listFn = useServerFn(listNotes);
  const saveFn = useServerFn(upsertNote);
  const delFn = useServerFn(deleteNote);
  const { data: notes = [], isLoading } = useQuery({ queryKey: ["notes"], queryFn: () => listFn() });
  const [editing, setEditing] = useState<{ id?: string; title: string; body_md: string } | null>(null);

  const save = useMutation({
    mutationFn: () => saveFn({ data: { id: editing?.id, title: editing?.title, body_md: editing?.body_md ?? "", target_kind: "general" } }),
    onSuccess: () => { toast.success("Note saved"); setEditing(null); qc.invalidateQueries({ queryKey: ["notes"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["notes"] }); },
  });

  if (isLoading) return <ArchiveLoading note="Opening the library" compact />;

  return (
    <div>
      <div className="mb-4">
        <button
          onClick={() => setEditing({ title: "", body_md: "" })}
          className="inline-flex items-center gap-2 text-xs bg-ink text-parchment px-3 py-2 rounded-sm hover:bg-ink-2"
        >
          <Plus className="h-3.5 w-3.5" /> New note
        </button>
      </div>

      {editing && (
        <div className="border border-ink/15 rounded-sm bg-parchment p-4 mb-6">
          <input
            value={editing.title}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            placeholder="Note title (optional)"
            className="w-full bg-transparent border-b border-ink/10 pb-2 mb-3 font-serif text-lg focus:outline-none focus:border-bronze"
          />
          <textarea
            value={editing.body_md}
            onChange={(e) => setEditing({ ...editing, body_md: e.target.value })}
            placeholder="Write a note in markdown…"
            className="w-full min-h-[140px] bg-transparent text-sm font-serif text-ink-2 resize-y focus:outline-none"
          />
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => save.mutate()}
              disabled={save.isPending || !editing.body_md.trim()}
              className="text-xs bg-ink text-parchment px-4 py-2 rounded-sm disabled:opacity-50 hover:bg-ink-2"
            >
              {save.isPending ? "Saving…" : "Save"}
            </button>
            <button onClick={() => setEditing(null)} className="text-xs text-ink-muted hover:text-ink px-3 py-2">Cancel</button>
          </div>
        </div>
      )}

      {notes.length === 0 ? (
        <div className="border border-dashed border-ink/15 rounded-sm p-10 text-center">
          <StickyNote className="h-6 w-6 text-bronze-deep mx-auto" />
          <p className="mt-3 font-serif italic text-ink-muted">No notes yet. Start one above.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="border border-ink/10 rounded-sm bg-parchment p-4 group">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  {n.title && <p className="font-serif text-lg leading-tight">{n.title}</p>}
                  <p className="text-sm text-ink-2 whitespace-pre-wrap mt-2 line-clamp-6 font-serif">{n.body_md}</p>
                  <p className="text-[10px] text-ink-muted mt-3 font-mono uppercase tracking-wider">
                    {new Date(n.updated_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditing({ id: n.id, title: n.title ?? "", body_md: n.body_md })}
                    className="p-1.5 text-ink-muted hover:text-ink opacity-0 group-hover:opacity-100"
                    title="Edit"
                  >
                    <FileText className="h-4 w-4" />
                  </button>
                  <button onClick={() => del.mutate(n.id)} className="p-1.5 text-ink-muted hover:text-destructive opacity-0 group-hover:opacity-100" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BookmarksPanel() {
  const qc = useQueryClient();
  const listFn = useServerFn(listBookmarks);
  const removeFn = useServerFn(removeBookmark);
  const { data: bms = [], isLoading } = useQuery({ queryKey: ["bookmarks"], queryFn: () => listFn() });

  const del = useMutation({
    mutationFn: (id: string) => removeFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookmarks"] }),
  });

  if (isLoading) return <ArchiveLoading note="Opening the library" compact />;

  if (bms.length === 0) {
    return (
      <div className="border border-dashed border-ink/15 rounded-sm p-10 text-center">
        <BookMarked className="h-6 w-6 text-bronze-deep mx-auto" />
        <p className="mt-3 font-serif italic text-ink-muted">Nothing bookmarked yet.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {bms.map((b) => (
        <li key={b.id} className="border border-ink/10 rounded-sm bg-parchment p-4 flex items-start gap-3 group">
          <BookMarked className="h-4 w-4 text-bronze-deep mt-1 shrink-0" />
          <div className="min-w-0 flex-1">
            {b.kind === "scenario" ? (
              <Link to="/simulate" search={{ id: b.ref_id } as never} className="text-sm hover:text-bronze-deep block truncate">{b.label}</Link>
            ) : (
              <p className="text-sm truncate">{b.label}</p>
            )}
            <p className="text-[10px] uppercase tracking-wider text-ink-muted mt-1">{b.kind} · {new Date(b.created_at).toLocaleDateString()}</p>
          </div>
          <button onClick={() => del.mutate(b.id)} className="p-1 text-ink-muted hover:text-destructive opacity-0 group-hover:opacity-100">
            <Trash2 className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
