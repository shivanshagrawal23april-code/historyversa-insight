import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// Small helper: slug generation
function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
}
function randSuffix(n = 6) {
  return Math.random().toString(36).slice(2, 2 + n);
}

// ================= PROJECTS =================

export const listProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects")
      .select("id, title, description, cover_emoji, is_public, slug, updated_at, created_at")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const createProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        title: z.string().min(1).max(120),
        description: z.string().max(2000).optional(),
        cover_emoji: z.string().max(4).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("projects")
      .insert({
        user_id: context.userId,
        title: data.title,
        description: data.description ?? null,
        cover_emoji: data.cover_emoji ?? "📜",
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ================= NOTES =================

export const listNotes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("notes")
      .select("id, title, body_md, target_kind, target_id, project_id, updated_at, created_at")
      .order("updated_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data ?? [];
  });

export const upsertNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid().optional(),
        title: z.string().max(200).optional(),
        body_md: z.string().max(20000),
        target_kind: z.enum(["scenario", "thread", "message", "entity", "general"]).default("general"),
        target_id: z.string().max(200).optional(),
        project_id: z.string().uuid().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    if (data.id) {
      const { data: row, error } = await context.supabase
        .from("notes")
        .update({
          title: data.title ?? null,
          body_md: data.body_md,
          target_kind: data.target_kind,
          target_id: data.target_id ?? null,
          project_id: data.project_id ?? null,
        })
        .eq("id", data.id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("notes")
      .insert({
        user_id: context.userId,
        title: data.title ?? null,
        body_md: data.body_md,
        target_kind: data.target_kind,
        target_id: data.target_id ?? null,
        project_id: data.project_id ?? null,
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("notes").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ================= BOOKMARKS =================

export const listBookmarks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("bookmarks")
      .select("id, kind, ref_id, label, meta, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data ?? [];
  });

export const addBookmark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        kind: z.enum(["scenario", "thread", "entity", "event", "share"]),
        ref_id: z.string().min(1).max(200),
        label: z.string().min(1).max(200),
        meta: z.record(z.string(), z.unknown()).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("bookmarks")
      .insert({ user_id: context.userId, kind: data.kind, ref_id: data.ref_id, label: data.label, meta: (data.meta ?? null) as never })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const removeBookmark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("bookmarks").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ================= SHARE (public snapshot) =================

export const shareScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ scenarioId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: scen, error } = await context.supabase
      .from("scenarios")
      .select("*")
      .eq("id", data.scenarioId)
      .single();
    if (error) throw error;

    const analysis = (scen.analysis ?? {}) as { abstract?: string; title?: string };
    const title = analysis.title || scen.title || "Alternate history scenario";
    const summary = analysis.abstract || scen.premise?.slice(0, 240) || "";

    // Try friendly slug, fall back to unique suffix on conflict
    const base = slugify(title) || "scenario";
    let slug = `${base}-${randSuffix(5)}`;

    const { data: row, error: shareErr } = await context.supabase
      .from("shared_reports")
      .insert({
        user_id: context.userId,
        slug,
        kind: "scenario",
        source_id: scen.id,
        title,
        summary,
        payload: { scenario: scen },
      })
      .select("slug")
      .single();

    if (shareErr) {
      // Retry once with fully random slug if collision
      slug = `s-${randSuffix(10)}`;
      const retry = await context.supabase
        .from("shared_reports")
        .insert({
          user_id: context.userId,
          slug,
          kind: "scenario",
          source_id: scen.id,
          title,
          summary,
          payload: { scenario: scen },
        })
        .select("slug")
        .single();
      if (retry.error) throw retry.error;
      return { slug: retry.data.slug };
    }
    return { slug: row.slug };
  });

// Public — no auth
export const getSharedReport = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data: row, error } = await supabase
      .from("shared_reports")
      .select("slug, kind, title, summary, payload, created_at, view_count")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw error;
    if (!row) return null;
    // best-effort view increment via service role would need admin — skip
    return row;
  });

// ================= USAGE EVENTS =================

export const logEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ kind: z.string().max(80), ref_id: z.string().max(200).optional(), meta: z.record(z.string(), z.unknown()).optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await context.supabase.from("usage_events").insert({
      user_id: context.userId,
      kind: data.kind,
      ref_id: data.ref_id ?? null,
      meta: (data.meta ?? null) as never,
    });
    return { ok: true };
  });

// ================= HOME AGGREGATE =================

export const getHomeFeed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [scenarios, threads, projects, bookmarks] = await Promise.all([
      context.supabase
        .from("scenarios")
        .select("id, title, premise, status, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
      context.supabase
        .from("chat_threads")
        .select("id, title, mode, subject, updated_at")
        .order("updated_at", { ascending: false })
        .limit(6),
      context.supabase
        .from("projects")
        .select("id, title, cover_emoji, updated_at")
        .order("updated_at", { ascending: false })
        .limit(6),
      context.supabase
        .from("bookmarks")
        .select("id, kind, ref_id, label, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    return {
      scenarios: scenarios.data ?? [],
      threads: threads.data ?? [],
      projects: projects.data ?? [],
      bookmarks: bookmarks.data ?? [],
    };
  });

// ================= SOURCES =================
import type {} from "@/integrations/supabase/types";

export const listSources = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ projectId: z.string().uuid().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("sources").select("*").order("created_at", { ascending: false });
    if (data.projectId) q = q.eq("project_id", data.projectId);
    const { data: rows, error } = await q;
    if (error) throw error;
    return rows ?? [];
  });

export const upsertSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      id: z.string().uuid().optional(),
      project_id: z.string().uuid().nullable().optional(),
      title: z.string().min(1).max(300),
      author: z.string().max(200).optional(),
      year: z.number().int().min(-4000).max(3000).optional(),
      url: z.string().url().max(1000).optional(),
      excerpt: z.string().max(4000).optional(),
      kind: z.string().max(40).default("reference"),
      confidence: z.number().min(0).max(1).default(0.75),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    if (data.id) {
      const { data: row, error } = await context.supabase
        .from("sources")
        .update({
          title: data.title, author: data.author ?? null, year: data.year ?? null,
          url: data.url ?? null, excerpt: data.excerpt ?? null, kind: data.kind, confidence: data.confidence,
        })
        .eq("id", data.id).select().single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase.from("sources").insert({
      user_id: context.userId,
      project_id: data.project_id ?? null,
      title: data.title, author: data.author ?? null, year: data.year ?? null,
      url: data.url ?? null, excerpt: data.excerpt ?? null, kind: data.kind, confidence: data.confidence,
    }).select().single();
    if (error) throw error;
    return row;
  });

export const deleteSource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("sources").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ================= NOTE VERSIONS =================

export const listNoteVersions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ noteId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("note_versions")
      .select("id, body_md, title, created_at")
      .eq("note_id", data.noteId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return rows ?? [];
  });

export const restoreNoteVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ versionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: ver, error } = await context.supabase.from("note_versions").select("note_id, body_md, title").eq("id", data.versionId).single();
    if (error) throw error;
    const { data: row, error: uErr } = await context.supabase.from("notes")
      .update({ body_md: ver.body_md, title: ver.title })
      .eq("id", ver.note_id).select().single();
    if (uErr) throw uErr;
    return row;
  });

// ================= PROJECT DETAIL =================

export const getProject = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const [proj, notes, sources, pinned] = await Promise.all([
      context.supabase.from("projects").select("*").eq("id", data.id).single(),
      context.supabase.from("notes").select("id, title, body_md, updated_at, created_at").eq("project_id", data.id).order("updated_at", { ascending: false }),
      context.supabase.from("sources").select("*").eq("project_id", data.id).order("created_at", { ascending: false }),
      context.supabase.from("project_entities").select("entity_id, entities(id, name, kind, era, brief)").eq("project_id", data.id),
    ]);
    if (proj.error) throw proj.error;
    return {
      project: proj.data,
      notes: notes.data ?? [],
      sources: sources.data ?? [],
      entities: (pinned.data ?? []).map((r) => r.entities).filter(Boolean),
    };
  });

export const pinEntity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ projectId: z.string().uuid(), entityId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("project_entities").insert({
      project_id: data.projectId, entity_id: data.entityId, user_id: context.userId,
    });
    if (error && !error.message.includes("duplicate")) throw error;
    return { ok: true };
  });
