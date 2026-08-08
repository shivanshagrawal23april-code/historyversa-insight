# Historical Image Experience Overhaul

## What's actually wrong today

Every image in an answer comes from a fixed set of 27 bundled pictures in the app. `EntityPlates` detects entity names in the answer text and shows that entity's single pre-assigned picture. So Napoleon always yields the same Napoleon plate, Rome always the same Rome plate — repetition is structural, not a ranking bug. There is no image search of any kind in the codebase yet.

So the fix is a real curation pipeline over authentic archival material, plus a smarter presentation layer. No image generation anywhere.

## 1. Real archival image source (retrieval, not generation)

Add a server-side archive search that queries **Wikimedia Commons / Wikipedia media** — museum scans, original paintings, period maps, manuscripts, sculptures, archival photographs. Each result keeps title, description, credit/licence, source page, dimensions, mime.

- Server function `searchArchiveImages` (batched: many concept queries in one call), with an in-memory + database-backed result cache so repeat topics stay fast.
- Hard filters: minimum resolution, no logos/icons/SVG diagrams/flag charts, no modern stock-looking photos, drop files whose titles signal irrelevance.
- The existing 27 bundled scenes stay as a graceful fallback and for the landing/exhibit pages — never as the only source in an answer.

## 2. Understand the question before choosing images

The historian answer already emits a `[[CONTEXT]]` envelope. Extend it with a `visuals` array the model fills in: 4–8 **visual beats** for this specific question, each with a concept label, a visual category (portrait, map, battle, architecture, artifact, manuscript, daily life, aftermath...), an era hint, a search phrase, and its role in the story (context → event → development → consequence).

So "Why did Napoleon invade Russia?" asks for Europe 1812, the invasion route map, Borodino, Moscow burning, the winter retreat — not four portraits. The prompt forbids repeating a category unless justified, and requires era-appropriate material (Mughal miniatures, illuminated manuscripts, Roman mosaics, WWII archival photography).

## 3. Curation and de-duplication

For each beat, retrieve candidates and score them:

- **Relevance** — title/description overlap with the beat and the answer's subject.
- **Quality** — resolution, aspect sanity, painting/photograph over diagram, richer description.
- **Novelty** — penalise anything recently shown.
- **Diversity** — penalise a category or subject already used in this same answer.

De-dupe near-identical images, not just identical URLs: normalise Commons file titles (strip crop/resize/retouch/detail suffixes, resolution and page numbers), and reject candidates sharing a normalised title, a source artwork page, or a very close title similarity with something already picked or recently seen.

Keep only beats that survive: **3 excellent images beat 8 mediocre ones**, and a beat with no good candidate is dropped rather than filled. Count flexes with the topic — 2–4 for a simple question, 4–6 for a normal one, 6–8 for a deep exploration — and never pads to a fixed grid.

## 4. Visual memory across the exploration

Track recently shown images per user — image identity, subject, category, era, when — persisted alongside the existing journey/usage tracking so it survives reloads and follows the thread. Recent items are excluded outright; older ones are deprioritised with a decaying penalty. Consequence: successive Napoleon questions progressively reveal campaign, Borodino, retreat, Waterloo, aftermath.

## 5. Editorial presentation

Replace the uniform 2-up plate grid in answers with an adaptive **Visual Dossier** that picks a layout from the number and shape of curated images:

- one strong image → cinematic hero with caption and credit
- two or three → asymmetric editorial pair/triptych
- four or more → museum sequence: hero + supporting plates in story order, with the narrative role as a small label
- portrait-heavy sets → framed portrait row; map-heavy sets → wide plates

Each image carries a one-line caption saying what it shows and why it matters, plus source/credit. Generous whitespace, gilt framing, existing museum-dark tokens — no new visual language, and no clutter.

The first image is chosen explicitly for relevance + beauty + significance + impact, not fame.

## 6. Where else this applies

Answers in Explore, Simulate reports, and Figure interviews all use the same curator so the whole product stops repeating itself. Landing page, civilization exhibits, and figure galleries keep their designed art untouched.

## Technical notes

- New: `src/lib/archive-images.server.ts` (Commons fetch + filtering), `src/lib/archive-images.functions.ts` (batched server fn, cached), `src/lib/image-curator.ts` (scoring, near-duplicate collapsing, category diversity), `src/lib/image-memory.ts` (recent-image ledger), `src/components/VisualDossier.tsx` (adaptive layouts).
- Edited: `src/lib/answer-context.ts` (parse `visuals`), `src/lib/ai.functions.ts` (visual-beat contract in the answer prompt), `src/routes/_authenticated.explore.tsx`, `_authenticated.simulate.tsx`, `_authenticated.figures.tsx` (render the dossier), `src/components/HistoricalMarkdown.tsx` (`EntityPlates` becomes the fallback only).
- One migration: a table for the recent-image ledger (owner-scoped RLS + grants) and an image-result cache table.
- Curated results are fetched asynchronously after the prose renders, so answers never wait on image retrieval; the dossier fades in.
- No image generation, no new AI provider, no removal of existing functionality.
