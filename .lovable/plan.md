## Goal

Turn HistoryVerse from a set of chat surfaces into an interconnected research platform. This pass ships two deeply-integrated modules on the current stack (TanStack Start + Lovable Cloud + Lovable AI), matching the editorial visual identity already established.

## What ships

### 1. Research Workspace (`/workspace/$projectId`)

An enterprise-grade workspace where a Project ties together notes, sources, entities, scenarios, and citations.

- **Three-pane editorial layout**: resizable left rail (project index), center canvas (notes/report), right dossier (citations + entities). Uses `react-resizable-panels` (already viable) with persisted widths per user.
- **Rich note editor**: TipTap with a restrained editorial toolbar (H2/H3, quote, callout, footnote, citation chip). Auto-save via debounced `createServerFn` mutation with optimistic Query cache.
- **Citations as first-class objects**: each `[n]` chip in a note links to a `sources` row (URL, title, author, year, excerpt). Inline hover reveals excerpt + confidence badge.
- **Evidence tree per claim**: right-panel view shows parent claim → supporting sources → contradicting sources, folded from AI extraction.
- **Version history**: append-only `note_versions` table; timeline scrubber restores any snapshot.
- **Report export**: server function composes notes → markdown → printable "monograph" view at `/workspace/$id/report` (already-styled `.markdown-body`, drop cap, folio corners).
- **Cross-linking**: `@` mentions an entity, `#` mentions a scenario; both resolve to internal routes and pull into the dossier.

### 2. Knowledge Graph & Historical Atlas (`/atlas`)

One canvas, two lenses on the same entities table, so nothing is siloed.

- **Graph lens**: `react-force-graph-2d` rendering `entities` + `entity_edges` (both tables already exist). Node color by kind (person/place/event/idea), edge weight by relationship strength. Editorial styling — parchment background, bronze edges, hand-drawn feel via SVG filter.
- **Atlas lens**: MapLibre GL with a muted historical basemap. Places from `entities` (lat/lng) render as engraved markers; a time-slider filters by `date_start`/`date_end`.
- **Shared selection state** in URL search params (`?entity=…&t=1450`) so graph ↔ map ↔ workspace all sync.
- **Detail drawer**: any entity opens a dossier with description, related entities, scenarios that reference it, and a "Cite in current project" action.
- **Seeded content**: migration seeds ~120 canonical entities and ~250 edges so the graph is meaningful on first load; users add more via a "+ Entity" form or by extracting from an Explorer response.

### 3. Connective tissue (small but essential)

- **Global command palette** (already scaffolded) gains: jump to any project, entity, scenario, note; run "Ask across my library" (RAG-lite over notes + sources using pgvector — schema only in this pass, retrieval stubbed to keyword search until embeddings land).
- **Explorer → Workspace bridge**: "Save to project" on any assistant response creates a note + citations; "Add to graph" extracts entities.
- **Simulator → Workspace bridge**: scenario reports get a "Open as project" that seeds notes + evidence tree.
- **Fix hydration mismatch** on `/auth` surfaced in runtime errors (Suspense/div mismatch inside AuthPage).

## Data model (migration)

New tables, all RLS-scoped to `auth.uid()` via existing `projects.user_id`:

- `sources` — id, project_id, title, author, year, url, excerpt, kind, confidence
- `note_versions` — id, note_id, body, created_at
- `note_citations` — id, note_id, source_id, anchor
- `entity_places` — entity_id, lat, lng, date_start, date_end (extends existing `entities` without changing it)
- `project_entities` — project_id, entity_id (many-to-many pins)
- `note_embeddings` — id, note_id, embedding vector(1536) *(schema only; enable pgvector)*

Existing tables reused as-is: `projects`, `notes`, `entities`, `entity_edges`, `scenarios`, `chat_threads`, `chat_messages`.

Every new public table gets `GRANT` + RLS + owner policies in the same migration.

## Architecture notes (technical)

- All data access via `createServerFn` + `requireSupabaseAuth`; loaders use `ensureQueryData` + `useSuspenseQuery` (Query default read shape).
- Autosave = `useMutation` with optimistic update on the note query key; invalidate versions on success.
- Graph/atlas load through one `getAtlas` server fn returning `{entities, edges, places}` — single round-trip, cached with `staleTime: 5min`.
- URL is the source of truth for atlas state (`validateSearch` + `loaderDeps`).
- Panel widths persisted in `profiles.ui_prefs` jsonb (added in migration).
- Bundle: dynamically import MapLibre and force-graph so the atlas route stays code-split.
- Keep the parchment/bronze design tokens; no new colors, no glassmorphism.

## Explicitly out of scope this pass

Real-time multi-cursor collaboration, MFA, billing/admin, WebSocket presence, full RAG (embeddings generation + retrieval), PDF/OCR ingestion, Prisma/Redis/tRPC swap. Schema hooks are laid for RAG so it can land next pass without rework.

## Deliverables

```text
src/routes/_authenticated.workspace.$projectId.tsx   (three-pane workspace)
src/routes/_authenticated.workspace.$projectId.report.tsx
src/routes/_authenticated.atlas.tsx                  (graph + map lenses)
src/components/workspace/{ProjectRail,NoteEditor,Dossier,CitationChip,VersionScrubber,EvidenceTree}.tsx
src/components/atlas/{GraphCanvas,MapCanvas,EntityDrawer,LensToggle,TimeSlider}.tsx
src/lib/workspace.functions.ts    (extend: notes CRUD, versions, citations, sources)
src/lib/atlas.functions.ts        (new: getAtlas, upsertEntity, upsertEdge, upsertPlace)
supabase migration                (tables above, RLS, GRANTs, pgvector extension, seed data)
src/routes/auth.tsx               (hydration fix)
```
