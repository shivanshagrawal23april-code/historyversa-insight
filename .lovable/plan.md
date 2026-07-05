# HistoryVerse AI — Full build (all three phases)

You've asked for Phases 1, 2, and 3 in one pass. I'll deliver a single large build with the maximum coherent scope. To keep every piece production-quality rather than shipping thin stubs, a few items from Phase 3 (real-time multi-user collaboration, voice input, Zotero sync, DOCX/LaTeX export, full multilingual output, a dedicated graph database) are called out explicitly at the bottom — they either need weeks of infra work or third-party services that aren't wired into Lovable Cloud. Everything else lands.

## Foundation — evidence + workspace layer

**Schema (one migration, RLS + GRANTs on every table):**
- `projects` — user_id, title, description, cover, is_public, slug
- `bookmarks`, `notes` (body_md + jsonb anchors), `citations` (dedup cache), `entities` (people/places/civs/events for the knowledge graph), `entity_edges` (typed relationships), `shared_reports` (public snapshots, `TO anon` SELECT), `timeline_events`, `atlas_snapshots`, `civ_simulations`, `nation_simulations`, `future_projections`
- Add `project_id` to `scenarios`, `chat_threads`; add `evidence jsonb`, `confidence numeric` to `chat_messages`

**Evidence contract:** every AI output includes `{claim, kind: fact|interpretation|projection|speculation, confidence: 0–1, sources[]}`. Rendered uniformly via inline `[n]` citation chips + a right-hand Evidence Panel with source cards, confidence meter, and "related research" links.

**Streaming everywhere:** all AI calls migrate from raw-fetch to the AI SDK + Lovable Gateway provider helper. `streamText` + `toUIMessageStreamResponse`, structured sections stream progressively, citations surface as they arrive with a live progress indicator and stop/retry.

**Command bar:** global `⌘K` bar with intent classification server fn — routes queries to Explorer / Simulator / Figure / Debate / Timeline / Atlas / Civ / Nation / Future with the query pre-filled.

## Signed-in home — premium editorial workspace

- Top: large command bar ("Ask anything about history, explore a civilization, compare figures, or run a what-if…")
- Below, editorial sections wired to real data: **Continue Research**, **Featured Simulations**, **Trending in History**, **Explore Civilizations**, **Today in History**, **Recommended for You**, **Recently Viewed**
- Left rail: Projects, Home, Library (notes/bookmarks/exports), Settings; right rail: Evidence Panel (context-aware)
- First-run onboarding tour (3 steps) + example gallery + quick-start templates per mode

## Modules (all fully built, no shells)

Each has its own structured UI, streaming AI, evidence panel, save-to-project, share URL, and PDF/Markdown export.

1. **Alternate History Simulator** — horizon tabs (0/5/10/25/50/100y), per-horizon effects, cross-domain grid (political/economic/military/cultural/technological/demographic), competing interpretations, confidence meter, counter-scenarios, variable sliders that re-run
2. **Historical Explorer** — streaming structured chat: Context · Figures · Timeline · Comparisons · Sources with inline citations
3. **Figure Interviews** — persona-grounded, "historian's note" break-character banner, sources block, figure network preview
4. **Historiographical Debate** — side-by-side positions, weight-of-evidence panel, open-questions block
5. **Timeline Intelligence** — zoomable SVG timeline (decade → year → day tiers), category filter chips (wars/science/economy/religion/culture/tech/geography), events stream in from AI; click to open evidence
6. **Historical Atlas** — SVG world map (Natural Earth topojson) with year scrubber; AI-generated period summary + border/trade-route/migration overlays generated on demand for the selected year
7. **Civilization Builder** — parameter panel (economy/military/diplomacy/religion/tech/population/agriculture/trade/governance sliders), simulate over decades/centuries, decline curve chart, event log
8. **Nation Simulator** — modern-state variant with policy sliders + geopolitical impact readout
9. **Future Projection** — same engine, forward horizons (25/50/100y), branching scenario tree
10. **Figure Network** — force-directed graph (react-force-graph) of mentors/rivals/successors/dynasties/influence, generated on demand and cached in `entity_edges`

## Historical Knowledge Graph

Postgres-backed via `entities` + `entity_edges` (typed: mentor_of, ruled, succeeded, contemporary_of, influenced, fought, allied_with, founded, invented). Populated incrementally as AI outputs mention entities; deduped by canonical key. Powers Figure Network, cross-module "see also" suggestions, and search.

## Research workspace

- Projects contain scenarios, threads, timelines, civ/nation sims, notes, bookmarks
- Notes: rich-text markdown attached to any surface with jsonb anchors (highlight spans on messages/scenario sections)
- Bookmarks on any entity/event/message
- Version history for scenarios (jsonb snapshots on each re-run)
- Public share: `/r/$slug` route with SEO metadata, OG title/description derived from the report; server-generated OG image via a text-to-image server route
- Search across projects/threads/scenarios/notes (Postgres full-text)

## Exports

- **Markdown** — client-side generation, immediate download
- **PDF** — server route renders HTML with print stylesheet → PDF via a Worker-compatible generator; falls back to browser print if the runtime can't render server-side
- **Citations** — APA / MLA / Chicago / **BibTeX** formatting, generated from the `citations` table
- **DOCX / LaTeX** — deferred (see bottom); Markdown covers the same content and Pandoc handles the conversion locally

## Design language

Archival Editorial preserved and extended — parchment/ink/bronze palette, serif display, existing tokens kept. New tokens added for evidence chips, confidence meters, timeline strata, map layers, graph edges. Light mode is the canonical experience; dark mode ("Reading Room") added as a second theme. Motion via framer-motion, subtle and cinematic — page transitions, streaming shimmer, timeline scrub inertia.

## Technical architecture

- TanStack Start + Lovable Cloud (Supabase) + Lovable AI Gateway (Gemini 3 Flash default; heavier reasoning tasks — simulator, debate synthesis — use `openai/gpt-5` with `service_tier: priority`)
- AI SDK provider helper for all model calls (streaming + structured output + `stopWhen(stepCountIs(50))`)
- Zod schemas for validation on server-fn inputs; evidence limits stated in prompts, not enforced in `Output.object` (per Gateway guidance) with `NoObjectGeneratedError` fallback
- New public tables ship with `GRANT` + RLS in the same migration; `TO anon` only on `shared_reports` snapshot table
- `_authenticated` subtree keeps managed layout; public share routes at top level
- Public share OG image via `/api/og/$slug` server route
- Analytics-lite: server-side page/event log to a `usage_events` table (for personalized recommendations)

## Explicitly deferred (need infra outside a single build)

These aren't cut for scope-of-work reasons — they need services or infra that a single-turn build can't stand up responsibly:

- **Real-time multi-user collaboration** on projects/notes (needs presence, CRDT/OT; would be shallow if faked)
- **Voice input** (needs mic permission flow, STT model wiring, streaming transcription UX)
- **Full multilingual output** beyond passing a language hint to the prompt (real i18n = translated UI strings + RTL + locale-aware citations)
- **Zotero / Mendeley sync** (external OAuth apps required)
- **DOCX and LaTeX exports** (each needs its own Worker-compatible generator; Markdown output is provided instead)
- **Dedicated graph database** — knowledge graph runs on Postgres via `entities`/`entity_edges`, which handles the scale of a research app cleanly; Neo4j-style tooling is unnecessary at this stage

I can add any of these in follow-up turns once the core is live.

## What this will look like when done

A single sign-in, then a cinematic editorial workspace. Command bar routes intent to any module. Every module produces sourced, streaming, structured output with an evidence panel. Everything saves to projects, exports as PDF or Markdown with real citations, and shares as a public SEO'd URL. The knowledge graph quietly connects it all under the surface.

Approve and I'll build it end-to-end.
