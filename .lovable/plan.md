# Pass 1 — The Canonical Corpus and the Core Destinations

## What the audit found

Working today: authentication, the AI historian gateway (Explorer, Debate, Figure interviews, Simulator), research projects, notes with version history, sources, bookmarks, the command palette, and the shared report pages. All of it persists and all of it is real — none of it gets touched destructively.

The real gaps:

- The museum's content is 6 figures, 3 civilizations and 5 eras hardcoded in `src/data/museum.ts`. Nothing is queryable, filterable or linkable.
- There are no figure detail pages. `/figures` opens a chat, never a dossier.
- Atlas and Knowledge Graph render correctly but start empty — they only ever show entities the user typed in by hand.
- The Timeline is a 5-button static wall. No zoom, no pan, no filters, no sense of what was happening elsewhere at the same moment.
- `/nations` and `/future` are prompt-suggestion screens whose buttons send you to `/simulate`. They are the two thinnest surfaces in the product.
- Everything sits behind sign-in, so there is no shareable page and no way to look before joining.

## What this pass builds

### 1. A seeded canonical corpus

New public, read-only tables holding authored history, kept separate from the existing user-owned `entities` table so no user data is affected:

- **figures** — around 60 people across all regions and eras: identity, dates, region, one-line significance, an aura descriptor, and long-form sections (origin, rise, ideology, achievements, failures, controversies, legacy, modern interpretation).
- **civilizations** — around 20, with span, region, thesis, the four system pillars, and statistics for comparison.
- **events** — around 250 dated events, each tagged by category (war, invention, idea, treaty, disaster, religion, science) and region, with coordinates where a place is meaningful.
- **places** — coordinates, era range, and what the location was.
- **relations** — typed links between any two corpus rows: ally, enemy, family, rival, mentor, caused, influenced, opposed, ruled, located in, preceded.
- **sources** already exists for user citations; canonical rows get their own citation records so figure pages cite real works with author, date and type.

Everything is readable by guests, writable by nobody through the app. Each row carries a certainty marker so pages can say plainly when scholarship is contested.

### 2. Figure pages that feel like a person, not a profile

`/figures/$slug` — full-bleed portrait, name and dates in the display serif over the image, then a scroll-driven narrative through the dossier sections. A margin rail carries the figure's own timeline; a map strip carries their geographical movement; quotes are set as pulled epigraphs; a relationship strip links to allies, opponents and mentors as real navigable pages. Achievements and failures sit adjacent, never resolved into a verdict. An "interrogate this figure" action drops into the existing interview chat with the dossier as context.

### 3. Atlas with a time control

The map keeps MapLibre and gains a era scrubber (500 BCE → 2000). Moving it changes what the Earth shows: places, events and figures alive in that window fade in and out, empire and civilization context updates, and clicking any marker opens the corpus entity. The existing user-entity layer stays as a personal overlay on top.

### 4. Timeline that shows simultaneity

A zoomable, pannable horizontal timeline over the event corpus. Region bands stack vertically so a single vertical slice answers "what else was happening in 1206?". Filters by era, region, category, civilization and figure. Hovering an event reveals its detail; clicking opens the entity.

### 5. Global search that queries the corpus

The command palette and Explorer both search real rows across figures, civilizations, events, places and sources, with era, region, category and importance filters. Results render editorially — a portrait and a line of significance, not a table. Natural-language queries ("people alive in 1450") route to the AI historian, which answers over the corpus and cites it.

### 6. Knowledge graph on real relations

The force graph reads the `relations` table instead of only user edges. Node types are colour-coded by kind, edges labelled by relation, and clicking any node navigates to that entity's page.

### 7. Public museum, private laboratory

Home, Explore, Atlas, Timeline, Figures, Civilizations and the Knowledge Graph become server-rendered public routes with their own metadata, so each is shareable. AI chat, the Simulator, notes, bookmarks and projects stay behind sign-in, and every gated action shows an inline "sign in to continue" rather than bouncing the visitor to a login screen. The sidebar shell becomes a public-aware navigation with a dedicated mobile architecture rather than a shrunk desktop menu.

Each destination gets deliberate loading, empty and error states, keyboard navigation, visible focus, and reduced-motion support.

## Deliberately not in this pass

`/nations` and `/future` stay as they are for now — they are the correct candidates for pass 2 along with History Laboratory depth, Simulator decision modelling, and the Civilization Builder. The art-direction sweep is pass 3. Naming them here so they are not mistaken for finished.

## Technical notes

- New corpus tables are created by migration with GRANT plus RLS: `SELECT` to `anon` and `authenticated`, no client write path. Existing tables and rows are untouched.
- Corpus reads go through public `createServerFn` handlers using a server publishable client, so public route loaders work during SSR and prerender. User-scoped reads keep using `requireSupabaseAuth`.
- Public routes move out of the `_authenticated` layout into top-level files; the protected subtree keeps its managed gate. Old paths keep working.
- Timeline and graph rendering are virtualized and the event query is server-side paged by window, so no large dataset is shipped to the browser.
- Seed data is written as literal `INSERT` statements inside the migration, not generated at page load.
- The corpus is large enough that I will build it in sequenced steps within this pass: schema and seed first, then figure pages, then Atlas, Timeline, search and graph.
