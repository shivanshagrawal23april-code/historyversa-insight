import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FolderOpen, Plus, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { listProjects, createProject, deleteProject } from "@/lib/workspace.functions";
import { toast } from "sonner";
import { ArchiveLoading } from "@/components/ArchiveLoading";

export const Route = createFileRoute("/_authenticated/projects")({
  head: () => ({ meta: [{ title: "Projects — HistoryVerse AI" }] }),
  component: ProjectsPage,
});

const EMOJIS = ["📜", "🏛️", "⚔️", "🕌", "⛵", "🐉", "🐎", "📕", "🗺️", "⚖️", "🔭", "💡"];

function ProjectsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listProjects);
  const createFn = useServerFn(createProject);
  const delFn = useServerFn(deleteProject);
  const { data: projects = [], isLoading } = useQuery({ queryKey: ["projects"], queryFn: () => listFn() });
  const [creating, setCreating] = useState<{ title: string; description: string; cover_emoji: string } | null>(null);

  const create = useMutation({
    mutationFn: () => createFn({ data: creating! }),
    onSuccess: () => { toast.success("Project created"); setCreating(null); qc.invalidateQueries({ queryKey: ["projects"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Project deleted"); qc.invalidateQueries({ queryKey: ["projects"] }); },
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-10 md:py-14">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow">Volumes of research</p>
            <h1 className="serif-display text-4xl md:text-5xl mt-3">Projects</h1>
            <p className="text-ink-soft mt-3 max-w-2xl">Gather related scenarios, threads, and notes under a single research question.</p>
          </div>
          <button
            onClick={() => setCreating({ title: "", description: "", cover_emoji: "📜" })}
            className="inline-flex items-center gap-2 text-xs bg-ink text-parchment px-4 py-2.5 rounded-sm hover:bg-ink-2"
          >
            <Plus className="h-3.5 w-3.5" /> New project
          </button>
        </div>

        {creating && (
          <div className="mt-6 border border-ink/15 rounded-sm bg-parchment p-5">
            <p className="eyebrow mb-3">New project</p>
            <input
              autoFocus
              value={creating.title}
              onChange={(e) => setCreating({ ...creating, title: e.target.value })}
              placeholder="Project title (e.g. Fall of empires)"
              className="w-full bg-transparent border-b border-ink/10 pb-2 mb-3 font-serif text-xl focus:outline-none focus:border-bronze"
            />
            <textarea
              value={creating.description}
              onChange={(e) => setCreating({ ...creating, description: e.target.value })}
              placeholder="A short description of the research question…"
              className="w-full min-h-[70px] bg-transparent text-sm text-ink-2 resize-y focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap gap-1 items-center">
              <span className="eyebrow mr-2">Icon:</span>
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setCreating({ ...creating, cover_emoji: e })}
                  className={`w-8 h-8 rounded-sm text-lg ${creating.cover_emoji === e ? "bg-ink text-parchment" : "hover:bg-parchment-3"}`}
                >{e}</button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => create.mutate()}
                disabled={create.isPending || !creating.title.trim()}
                className="text-xs bg-ink text-parchment px-4 py-2 rounded-sm disabled:opacity-50 hover:bg-ink-2"
              >
                {create.isPending ? "Creating…" : "Create"}
              </button>
              <button onClick={() => setCreating(null)} className="text-xs text-ink-muted hover:text-ink px-3 py-2">Cancel</button>
            </div>
          </div>
        )}

        <div className="mt-10">
          {isLoading ? (
            <ArchiveLoading note="Loading your research" compact />
          ) : projects.length === 0 ? (
            <div className="border border-dashed border-ink/15 rounded-sm p-14 text-center">
              <FolderOpen className="h-8 w-8 text-bronze-deep mx-auto" />
              <p className="mt-4 font-serif italic text-lg text-ink-2">No projects yet.</p>
              <p className="text-xs text-ink-muted mt-2">A project keeps your scenarios, threads, and notes together.</p>
            </div>
          ) : (
            <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {projects.map((p) => (
                <li key={p.id} className="border border-ink/10 rounded-sm bg-parchment p-5 group">
                  <div className="flex items-start justify-between">
                    <div className="text-2xl">{p.cover_emoji ?? "📜"}</div>
                    <button
                      onClick={() => del.mutate(p.id)}
                      className="opacity-0 group-hover:opacity-100 text-ink-muted hover:text-destructive p-1"
                    ><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <p className="font-serif text-xl mt-3 leading-tight">{p.title}</p>
                  {p.description && <p className="text-sm text-ink-muted mt-2 line-clamp-3">{p.description}</p>}
                  <p className="text-[10px] font-mono uppercase tracking-wider text-bronze-deep mt-4">
                    Updated {new Date(p.updated_at).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
