import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import { ArrowLeft, BookOpen, Plus, Trash2, History, ExternalLink, FileText, Quote, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { getProject, listSources, upsertSource, deleteSource, listNoteVersions, restoreNoteVersion } from "@/lib/workspace.functions";
import { upsertNote, deleteNote } from "@/lib/workspace.functions";

const projectQuery = (id: string) => queryOptions({
  queryKey: ["project", id],
  queryFn: () => getProject({ data: { id } }),
});

export const Route = createFileRoute("/_authenticated/workspace/$projectId")({
  head: () => ({ meta: [{ title: "Research Workspace — HistoryVerse AI" }] }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(projectQuery(params.projectId)),
  component: WorkspacePage,
});

function WorkspacePage() {
  const { projectId } = Route.useParams();
  const { data } = useSuspenseQuery(projectQuery(projectId));
  const [activeNoteId, setActiveNoteId] = useState<string | null>(data.notes[0]?.id ?? null);
  const qc = useQueryClient();

  const createNote = useMutation({
    mutationFn: () => upsertNote({ data: { body_md: "# Untitled note\n\nBegin here…", title: "Untitled note", target_kind: "general", project_id: projectId } }),
    onSuccess: (n) => { qc.invalidateQueries({ queryKey: ["project", projectId] }); setActiveNoteId(n.id); },
  });

  return (
    <div className="h-screen flex flex-col bg-parchment">
      {/* Masthead */}
      <header className="border-b border-ink/10 bg-parchment/90 backdrop-blur px-5 h-14 flex items-center gap-4 shrink-0">
        <Link to="/projects" className="text-ink-muted hover:text-ink flex items-center gap-1.5 text-sm">
          <ArrowLeft className="h-3.5 w-3.5" /> Projects
        </Link>
        <div className="h-4 w-px bg-ink/15" />
        <span className="text-2xl">{data.project.cover_emoji ?? "📜"}</span>
        <h1 className="font-serif text-lg text-ink truncate flex-1">{data.project.title}</h1>
        <Link to="/atlas" className="text-xs text-ink-muted hover:text-ink flex items-center gap-1.5">Atlas <ExternalLink className="h-3 w-3" /></Link>
      </header>

      <div className="flex-1 min-h-0">
        <PanelGroup orientation="horizontal">
          {/* Left rail: notes list */}
          <Panel defaultSize={20} minSize={14} maxSize={30}>
            <aside className="h-full border-r border-ink/10 bg-parchment-2/40 overflow-y-auto">
              <div className="p-4 flex items-center justify-between">
                <p className="eyebrow">Notes</p>
                <button
                  onClick={() => createNote.mutate()}
                  className="text-ink-muted hover:text-ink"
                  title="New note"
                ><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <ul>
                {data.notes.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => setActiveNoteId(n.id)}
                      className={`w-full text-left px-4 py-2.5 border-b border-ink/8 ${activeNoteId === n.id ? "bg-ink/95 text-parchment" : "text-ink-soft hover:bg-parchment-3/40 hover:text-ink"}`}
                    >
                      <div className="font-serif text-sm truncate">{n.title || firstLine(n.body_md)}</div>
                      <div className={`text-[10px] font-mono mt-0.5 ${activeNoteId === n.id ? "text-bronze" : "text-ink-muted"}`}>
                        {new Date(n.updated_at).toLocaleDateString()}
                      </div>
                    </button>
                  </li>
                ))}
                {data.notes.length === 0 && (
                  <li className="p-4 text-sm text-ink-muted font-serif italic">
                    No notes yet. Begin one to open the folio.
                  </li>
                )}
              </ul>
            </aside>
          </Panel>

          <PanelResizeHandle className="w-px bg-ink/10 hover:bg-bronze transition-colors" />

          {/* Center: editor */}
          <Panel defaultSize={55} minSize={30}>
            <div className="h-full overflow-y-auto">
              {activeNoteId ? (
                <NoteEditor noteId={activeNoteId} projectId={projectId} note={data.notes.find((n) => n.id === activeNoteId)!} />
              ) : (
                <EmptyEditor onCreate={() => createNote.mutate()} />
              )}
            </div>
          </Panel>

          <PanelResizeHandle className="w-px bg-ink/10 hover:bg-bronze transition-colors" />

          {/* Right: dossier */}
          <Panel defaultSize={25} minSize={18} maxSize={40}>
            <Dossier projectId={projectId} entities={data.entities as Array<{ id: string; name: string; kind: string; era: string | null; brief: string | null }>} />
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}

function firstLine(md: string): string {
  const line = md.split("\n").find((l) => l.trim().length > 0) ?? "Untitled";
  return line.replace(/^#+\s*/, "").slice(0, 60);
}

function EmptyEditor({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="h-full flex items-center justify-center p-10">
      <div className="text-center max-w-md">
        <BookOpen className="h-8 w-8 mx-auto text-bronze-deep" />
        <p className="eyebrow mt-4">The folio is empty</p>
        <h2 className="serif-display text-3xl mt-2">Begin a note.</h2>
        <p className="mt-3 text-sm text-ink-muted font-serif italic">
          Every project begins with a first line. Draw a passage from the archive, or write your own.
        </p>
        <button onClick={onCreate} className="mt-6 bg-ink text-parchment rounded-sm px-4 py-2 text-sm hover:bg-ink-2">
          Open a new note
        </button>
      </div>
    </div>
  );
}

function NoteEditor({ noteId, projectId, note }: {
  noteId: string; projectId: string;
  note: { id: string; title: string | null; body_md: string; updated_at: string };
}) {
  const [title, setTitle] = useState(note.title ?? "");
  const [body, setBody] = useState(note.body_md);
  const [preview, setPreview] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const qc = useQueryClient();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // reset when switching notes
  useEffect(() => {
    setTitle(note.title ?? "");
    setBody(note.body_md);
    setSaving("idle");
  }, [note.id]);   // eslint-disable-line react-hooks/exhaustive-deps

  const save = useMutation({
    mutationFn: (d: { title: string; body_md: string }) =>
      upsertNote({ data: { id: noteId, title: d.title, body_md: d.body_md, target_kind: "general", project_id: projectId } }),
    onMutate: () => setSaving("saving"),
    onSuccess: () => { setSaving("saved"); qc.invalidateQueries({ queryKey: ["project", projectId] }); qc.invalidateQueries({ queryKey: ["note-versions", noteId] }); },
    onError: (e: Error) => { toast.error(e.message); setSaving("idle"); },
  });

  const del = useMutation({
    mutationFn: () => deleteNote({ data: { id: noteId } }),
    onSuccess: () => { toast.success("Note deleted"); qc.invalidateQueries({ queryKey: ["project", projectId] }); },
  });

  function scheduleSave(nextTitle: string, nextBody: string) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => save.mutate({ title: nextTitle, body_md: nextBody }), 900);
  }

  return (
    <div className="max-w-3xl mx-auto px-8 md:px-14 py-10">
      <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted mb-6">
        <span>{saving === "saving" ? "Saving…" : saving === "saved" ? "Saved" : "Draft"}</span>
        <div className="flex items-center gap-3">
          <button onClick={() => setPreview((p) => !p)} className="hover:text-ink">{preview ? "Edit" : "Preview"}</button>
          <button onClick={() => setVersionsOpen((o) => !o)} className="hover:text-ink flex items-center gap-1"><History className="h-3 w-3" /> History</button>
          <button onClick={() => { if (confirm("Delete this note?")) del.mutate(); }} className="hover:text-crimson"><Trash2 className="h-3 w-3" /></button>
        </div>
      </div>

      <input
        value={title}
        onChange={(e) => { setTitle(e.target.value); scheduleSave(e.target.value, body); }}
        placeholder="Note title"
        className="w-full bg-transparent serif-display text-4xl md:text-5xl focus:outline-none placeholder:text-ink-muted/40 mb-6"
      />

      {preview ? (
        <div className="markdown-body min-h-[400px]">
          <ReactMarkdown>{body || "*Nothing yet.*"}</ReactMarkdown>
        </div>
      ) : (
        <textarea
          value={body}
          onChange={(e) => { setBody(e.target.value); scheduleSave(title, e.target.value); }}
          rows={24}
          className="w-full bg-transparent font-serif text-base leading-relaxed focus:outline-none resize-none placeholder:text-ink-muted/40"
          placeholder="Begin here. Markdown is welcome. Use [1] for citations linked from the dossier."
        />
      )}

      {versionsOpen && <VersionScrubber noteId={noteId} onClose={() => setVersionsOpen(false)} projectId={projectId} />}
    </div>
  );
}

function VersionScrubber({ noteId, projectId, onClose }: { noteId: string; projectId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["note-versions", noteId],
    queryFn: () => listNoteVersions({ data: { noteId } }),
  });
  const restore = useMutation({
    mutationFn: (versionId: string) => restoreNoteVersion({ data: { versionId } }),
    onSuccess: () => { toast.success("Version restored"); qc.invalidateQueries({ queryKey: ["project", projectId] }); onClose(); },
  });

  return (
    <div className="fixed inset-0 bg-ink/50 z-40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-parchment border border-ink/20 rounded-sm w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Prior states</p>
        <h3 className="serif-display text-2xl mt-1 mb-5">Version history</h3>
        {q.isLoading && <p className="text-ink-muted italic">Loading…</p>}
        {q.data && q.data.length === 0 && <p className="text-ink-muted italic font-serif">No prior versions yet — edits will build history over time.</p>}
        <ul className="space-y-2">
          {q.data?.map((v) => (
            <li key={v.id} className="border border-ink/10 p-3 rounded-sm bg-parchment-2/30">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-mono text-ink-muted">{new Date(v.created_at).toLocaleString()}</div>
                <button onClick={() => restore.mutate(v.id)} className="text-xs flex items-center gap-1 text-bronze-deep hover:text-ink"><RotateCcw className="h-3 w-3" /> Restore</button>
              </div>
              <p className="text-xs text-ink-soft font-serif line-clamp-3">{v.body_md.slice(0, 240)}…</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Dossier({ projectId, entities }: { projectId: string; entities: Array<{ id: string; name: string; kind: string; era: string | null; brief: string | null }> }) {
  const qc = useQueryClient();
  const sourcesQ = useQuery({
    queryKey: ["sources", projectId],
    queryFn: () => listSources({ data: { projectId } }),
  });
  const [addOpen, setAddOpen] = useState(false);
  const removeSrc = useMutation({
    mutationFn: (id: string) => deleteSource({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sources", projectId] }),
  });

  return (
    <aside className="h-full overflow-y-auto bg-parchment-2/20 border-l border-ink/10">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="eyebrow flex items-center gap-1.5"><Quote className="h-3 w-3" /> Sources</p>
          <button onClick={() => setAddOpen(true)} className="text-ink-muted hover:text-ink"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        <ul className="mt-3 space-y-2">
          {sourcesQ.data?.map((s, i) => (
            <li key={s.id} className="border border-ink/10 rounded-sm p-3 bg-parchment/60 group">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[10px] font-mono text-bronze-deep">[{i + 1}]</div>
                <button onClick={() => removeSrc.mutate(s.id)} className="opacity-0 group-hover:opacity-100 text-ink-muted hover:text-crimson"><Trash2 className="h-3 w-3" /></button>
              </div>
              <div className="font-serif text-sm text-ink leading-snug">{s.title}</div>
              <div className="text-[11px] text-ink-muted mt-1">
                {[s.author, s.year].filter(Boolean).join(" · ")}
              </div>
              {s.excerpt && <p className="mt-2 text-xs italic text-ink-soft font-serif line-clamp-3">"{s.excerpt}"</p>}
              {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-[11px] text-bronze-deep hover:text-ink"><ExternalLink className="h-3 w-3" /> Open</a>}
            </li>
          ))}
          {sourcesQ.data && sourcesQ.data.length === 0 && (
            <li className="text-xs text-ink-muted italic font-serif px-1">No sources cited yet.</li>
          )}
        </ul>

        {entities.length > 0 && (
          <>
            <div className="rule-ornament text-ink/20 my-6" />
            <p className="eyebrow flex items-center gap-1.5"><FileText className="h-3 w-3" /> Pinned entities</p>
            <ul className="mt-3 space-y-2">
              {entities.map((e) => (
                <li key={e.id} className="text-sm">
                  <div className="font-serif text-ink">{e.name}</div>
                  <div className="text-[10px] font-mono text-ink-muted">{[e.kind, e.era].filter(Boolean).join(" · ")}</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {addOpen && <AddSourceDialog projectId={projectId} onClose={() => setAddOpen(false)} />}
    </aside>
  );
}

function AddSourceDialog({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");
  const [url, setUrl] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: () => upsertSource({ data: {
      project_id: projectId, title,
      author: author || undefined,
      year: year ? Number(year) : undefined,
      url: url || undefined,
      excerpt: excerpt || undefined,
      kind: "reference",
      confidence: 0.75,
    } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sources", projectId] }); toast.success("Source added"); onClose(); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="fixed inset-0 bg-ink/50 z-40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-parchment border border-ink/20 rounded-sm w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Cite</p>
        <h3 className="serif-display text-2xl mt-1 mb-5">Add source</h3>
        <form onSubmit={(e) => { e.preventDefault(); mut.mutate(); }} className="space-y-3">
          <input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent focus:outline-none focus:border-bronze" />
          <div className="grid grid-cols-[1fr_100px] gap-3">
            <input placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
            <input placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} className="border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
          </div>
          <input placeholder="URL (optional)" value={url} onChange={(e) => setUrl(e.target.value)} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent" />
          <textarea placeholder="Excerpt (optional)" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} className="w-full border border-ink/20 rounded-sm px-3 py-2 text-sm bg-transparent font-serif" />
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-ink/20 rounded-sm py-2 text-sm hover:bg-parchment-2">Cancel</button>
            <button type="submit" disabled={mut.isPending} className="flex-1 bg-ink text-parchment rounded-sm py-2 text-sm hover:bg-ink-2 disabled:opacity-50">
              {mut.isPending ? "Saving…" : "Add source"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
