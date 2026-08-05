# HistoryVersa — Museum Overhaul (one pass)

A focused visual + UX overhaul. No rebuild, no phases, no removed functionality. The app keeps its current backend (auth, scenarios, threads, workspace, atlas) and gains a museum skin, a real civilization exhibition layer, a dossier-style historian, and honest locked features.

## What changes

### 1. Landing page — cinematic civilization hero
- Rebuild the hero of `/` around a full-bleed civilization scene that rotates per visit (random pick on load, then slow cross-fade between 3–4 scenes).
- Overlay shows only: civilization name, era span, one line of metadata, and a single primary action.
  ```text
  HISTORY IS NOT THE PAST.
  Explore civilizations, people, conflicts and ideas across thousands of years.
  [ EXPLORE HISTORY ]

  ROMAN EMPIRE · 27 BCE — 476 CE
  ```
- Slow ken-burns + 1.2s cross-fade, no arrows, no dots, no autoplay carousel feel.
- All "AI-forward" language removed from marketing copy sitewide. AI stays the engine, history is the product.

### 2. Explore Civilizations
- Landing + `/civilizations` present the 18 seeded civilizations as full-width cinematic bands (image, name, one-line thesis, era, "Explore civilization"), not cards. Each band gets a distinct visual treatment (crop, tint temperature, label placement) so Rome doesn't look like Mughal India.

### 3. Civilization exhibition pages (new)
- New public route `/civilizations/$slug` — a museum exhibition, not a paragraph:
  hero image · name · span · then sections **Origins, Territory, Government, Military, Economy, Culture, Religion, Technology, Key figures, Key events, Decline, Legacy**, followed by a mini timeline strip, atlas link, and related civilizations.
- Content comes from the seeded `hv_civilizations` record (thesis, pillars, stats, counterfactual) plus a curated per-civilization editorial file for the twelve sections, so pages are instant and identical on every visit — not AI text generated on load. Key figures are joined from the 36 seeded `hv_figures`.

### 4. Historian interface — archival terminal → dossier
- Replace the chat-box entry on the historian surface with an archival research terminal: large serif prompt "What would you like to investigate?", hairline input, four example inquiries beneath.
- On submit, the terminal lifts into a **Historical Dossier** layout with fixed sections: Direct answer · Context · Timeline · Key people · Key locations · Causes · Consequences · Related civilizations · Sources. Rendered as museum labels and rules, not chat bubbles. Follow-up questions continue below in the same dossier register.

### 5. Better answers (behavioral, not cosmetic)
- The explorer prompt in `src/lib/ai.functions.ts` becomes a structured dossier contract: the model must return the named sections, give dated specifics, separate causes from consequences, name people and places, avoid filler and "history teaches us" endings, avoid unsupported claims, and cite real sources or say none is available.
- Same call path, same tables, same streaming/persistence — only the system prompt and the response shape change, so existing threads still render.

### 6. Historical people imagery
- Regenerate figure portraits so each is immediately recognizable and composed like a museum portrait: Napoleon in iconic bicorne/military presence, Caesar as Roman marble/laurel, Cleopatra in Ptolemaic register, plus Alexander, Genghis Khan, Akbar, Ashoka, Augustus, Constantine, Salahuddin. Dramatic chiaroscuro, gilt-frame treatment, no generic headshots.
- New cinematic civilization scenes for Rome, Egypt, Greece, Maurya, Mughal, Ottoman, Maya/Inca, China, Japan, Medieval Europe.

### 7. Loading experience
- Replace spinners on the museum/historian surfaces with a contextual archive opening: progressive line ("Consulting the archive…", "Tracing the timeline…", "Mapping historical connections…"), a hairline progress rule, and fading archival metadata. Real duration only — no artificial delay.

### 8. Locked features (honest, desirable)
- `Civilization Builder` (new placeholder destination), `Nation Simulator`, `Future Forecast`, `Advanced Timeline Explorer` become locked exhibition panels: strong image, name, one-line promise, status chip (AVAILABLE / BETA / EXPERIMENTAL / IN DEVELOPMENT / COMING SOON), small lock, and a non-interactive visual preview of the eventual interface. Dark cinematic overlay, never grayed out. Nothing pretends to work.

### 9. Visual polish across existing screens
- Reduce rounded cards, gradients, glow borders and pill clusters; increase full-width imagery, museum labels, serif headlines, hairline rules, asymmetry and editorial spacing — applied to home, figures, timeline, atlas shell, simulate and debate without touching their logic.

## Technical notes
- New files: `src/routes/civilizations.$slug.tsx` (public), `src/data/civilization-exhibits.ts` (editorial section content), `src/components/HeroRotator.tsx`, `src/components/ArchiveLoader.tsx`, `src/components/LockedPanel.tsx`, `src/components/Dossier.tsx`.
- Edited: `src/routes/index.tsx`, `_authenticated.civilizations.tsx`, `_authenticated.explore.tsx`, `_authenticated.home.tsx`, `_authenticated.figures.tsx`, `_authenticated.nations.tsx`, `_authenticated.future.tsx`, `_authenticated.timeline.tsx`, `src/lib/ai.functions.ts` (explorer prompt only), `src/data/museum.ts`, `src/styles.css`.
- No schema migration required: `hv_civilizations` (18 rows) and `hv_figures` (36 rows) are already seeded; the exhibition pages read them plus the editorial file. `hv_events` is empty, so timeline strips draw from the editorial per-civilization event lists.
- Images are generated into `src/assets` and imported directly; existing assets are replaced only where they are the weak generic portraits.
- Palette and type stay on the established museum tokens (obsidian, parchment, antique gold, burgundy, stone; Cormorant Garamond + Inter).
