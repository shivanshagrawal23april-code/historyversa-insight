import sceneRome from "@/assets/scene-rome.jpg";
import sceneEgypt from "@/assets/scene-egypt.jpg";
import sceneGreece from "@/assets/scene-greece.jpg";
import sceneMaurya from "@/assets/scene-maurya.jpg";
import sceneMughal from "@/assets/scene-mughal.jpg";
import sceneOttoman from "@/assets/scene-ottoman.jpg";
import sceneMaya from "@/assets/scene-maya.jpg";
import sceneInca from "@/assets/scene-inca.jpg";
import sceneChina from "@/assets/scene-china.jpg";
import sceneJapan from "@/assets/scene-japan.jpg";
import sceneMedieval from "@/assets/scene-medieval.jpg";
import civByz from "@/assets/civ-byzantium.jpg";
import heroHall from "@/assets/hero-hall.jpg";
import figCaesar from "@/assets/fig-caesar.jpg";
import figCleopatra from "@/assets/fig-cleopatra.jpg";
import figNapoleon from "@/assets/fig-napoleon.jpg";
import figGenghis from "@/assets/fig-genghis.jpg";
import figCurie from "@/assets/fig-curie.jpg";
import figKhaldun from "@/assets/fig-khaldun.jpg";
import figAlexander from "@/assets/fig-alexander.jpg";
import figAkbar from "@/assets/fig-akbar.jpg";
import figAshoka from "@/assets/fig-ashoka.jpg";
import figSaladin from "@/assets/fig-saladin.jpg";

/**
 * The clickable historical corpus. Every entity here becomes an interactive
 * mention wherever it appears in generated prose, and contributes cinematic
 * plate imagery to the answer beside it.
 */
export type EntityKind = "civilization" | "figure" | "battle" | "place";

export type Entity = {
  id: string;
  label: string;
  kind: EntityKind;
  /** era / date line shown on the plate caption */
  span: string;
  aliases: string[];
  image?: string;
  /** exhibition slug — opens the immersive civilization environment */
  exhibit?: string;
  /** figure gallery id — opens the portrait dossier + interview */
  figure?: string;
  /** question fired into the archive when no dedicated destination exists */
  ask?: string;
};

const CIVS: Entity[] = [
  { id: "rome", label: "Roman Empire", kind: "civilization", span: "27 BCE — 476 CE", exhibit: "rome", image: sceneRome, aliases: ["Roman Empire", "Ancient Rome", "Roman Republic", "Romans", "Rome"] },
  { id: "egypt", label: "Ancient Egypt", kind: "civilization", span: "c. 3100 — 30 BCE", exhibit: "egypt", image: sceneEgypt, aliases: ["Ancient Egypt", "Pharaonic Egypt", "Egyptians", "Old Kingdom", "New Kingdom", "Egypt"] },
  { id: "greece", label: "Classical Greece", kind: "civilization", span: "c. 800 — 146 BCE", exhibit: "greece", image: sceneGreece, aliases: ["Classical Greece", "Ancient Greece", "Hellenistic world", "Greeks", "Greece"] },
  { id: "maurya", label: "Maurya Empire", kind: "civilization", span: "c. 322 — 185 BCE", exhibit: "maurya", image: sceneMaurya, aliases: ["Maurya Empire", "Mauryan Empire", "Maurya", "Magadha"] },
  { id: "mughal", label: "Mughal Empire", kind: "civilization", span: "1526 — 1857", exhibit: "mughal", image: sceneMughal, aliases: ["Mughal Empire", "Mughals", "Mughal"] },
  { id: "ottoman", label: "Ottoman Empire", kind: "civilization", span: "1299 — 1922", exhibit: "ottoman", image: sceneOttoman, aliases: ["Ottoman Empire", "Ottomans", "Sublime Porte", "Ottoman"] },
  { id: "maya", label: "Maya Civilization", kind: "civilization", span: "c. 2000 BCE — 1697 CE", exhibit: "maya", image: sceneMaya, aliases: ["Maya Civilization", "Maya civilisation", "Mayan", "Maya"] },
  { id: "inca", label: "Inca Empire", kind: "civilization", span: "1438 — 1533", exhibit: "inca", image: sceneInca, aliases: ["Inca Empire", "Tawantinsuyu", "Incas", "Inca"] },
  { id: "china", label: "Imperial China", kind: "civilization", span: "221 BCE — 1912 CE", exhibit: "china", image: sceneChina, aliases: ["Imperial China", "Han dynasty", "Tang dynasty", "Song dynasty", "Ming dynasty", "Qing dynasty", "China"] },
  { id: "japan", label: "Feudal Japan", kind: "civilization", span: "1185 — 1868", exhibit: "japan", image: sceneJapan, aliases: ["Feudal Japan", "Tokugawa shogunate", "Sengoku", "samurai", "Japan"] },
  { id: "medieval-europe", label: "Medieval Europe", kind: "civilization", span: "c. 500 — 1500", exhibit: "medieval-europe", image: sceneMedieval, aliases: ["Medieval Europe", "Middle Ages", "Christendom", "feudal Europe"] },
  { id: "byzantium", label: "Byzantium", kind: "civilization", span: "330 — 1453", image: civByz, ask: "Give me the full historical dossier on the Byzantine Empire.", aliases: ["Byzantine Empire", "Eastern Roman Empire", "Byzantium"] },
];

const FIGURES: Entity[] = [
  { id: "caesar", label: "Julius Caesar", kind: "figure", span: "100 — 44 BCE", figure: "caesar", image: figCaesar, aliases: ["Julius Caesar", "Caesar"] },
  { id: "cleopatra", label: "Cleopatra VII", kind: "figure", span: "69 — 30 BCE", figure: "cleopatra", image: figCleopatra, aliases: ["Cleopatra VII", "Cleopatra"] },
  { id: "napoleon", label: "Napoleon Bonaparte", kind: "figure", span: "1769 — 1821", figure: "napoleon", image: figNapoleon, aliases: ["Napoleon Bonaparte", "Napoleon"] },
  { id: "genghis", label: "Genghis Khan", kind: "figure", span: "c. 1162 — 1227", figure: "genghis", image: figGenghis, aliases: ["Genghis Khan", "Chinggis Khan", "Temujin"] },
  { id: "curie", label: "Marie Curie", kind: "figure", span: "1867 — 1934", figure: "curie", image: figCurie, aliases: ["Marie Curie", "Madame Curie"] },
  { id: "khaldun", label: "Ibn Khaldun", kind: "figure", span: "1332 — 1406", figure: "khaldun", image: figKhaldun, aliases: ["Ibn Khaldun"] },
  { id: "alexander", label: "Alexander the Great", kind: "figure", span: "356 — 323 BCE", image: figAlexander, ask: "Give me the historical dossier on Alexander the Great — campaigns, administration and legacy.", aliases: ["Alexander the Great", "Alexander III of Macedon", "Alexander"] },
  { id: "akbar", label: "Akbar", kind: "figure", span: "1542 — 1605", image: figAkbar, ask: "Give me the historical dossier on Akbar and the Mughal system of rule.", aliases: ["Akbar the Great", "Akbar"] },
  { id: "ashoka", label: "Ashoka", kind: "figure", span: "c. 304 — 232 BCE", image: figAshoka, ask: "Give me the historical dossier on Ashoka, his edicts and the Mauryan state.", aliases: ["Ashoka the Great", "Ashoka", "Asoka"] },
  { id: "saladin", label: "Saladin", kind: "figure", span: "1137 — 1193", image: figSaladin, ask: "Give me the historical dossier on Saladin and the Ayyubid response to the Crusades.", aliases: ["Salah ad-Din", "Saladin"] },
  { id: "augustus", label: "Augustus", kind: "figure", span: "63 BCE — 14 CE", image: sceneRome, ask: "How did Augustus turn the Roman Republic into a durable monarchy?", aliases: ["Augustus", "Octavian"] },
  { id: "constantine", label: "Constantine I", kind: "figure", span: "c. 272 — 337", image: civByz, ask: "What did Constantine I actually change about the Roman Empire?", aliases: ["Constantine the Great", "Constantine I", "Constantine"] },
  { id: "trajan", label: "Trajan", kind: "figure", span: "53 — 117 CE", image: sceneRome, ask: "What did Rome look like at its greatest extent under Trajan?", aliases: ["Trajan"] },
  { id: "hannibal", label: "Hannibal", kind: "figure", span: "247 — 183 BCE", image: sceneRome, ask: "How close did Hannibal come to defeating Rome?", aliases: ["Hannibal Barca", "Hannibal"] },
  { id: "suleiman", label: "Suleiman the Magnificent", kind: "figure", span: "1494 — 1566", image: sceneOttoman, ask: "Give me the dossier on Suleiman the Magnificent and Ottoman power at its height.", aliases: ["Suleiman the Magnificent", "Suleiman"] },
];

const BATTLES: Entity[] = [
  { id: "actium", label: "Battle of Actium", kind: "battle", span: "31 BCE", image: sceneRome, aliases: ["Battle of Actium", "Actium"] },
  { id: "cannae", label: "Battle of Cannae", kind: "battle", span: "216 BCE", image: sceneRome, aliases: ["Battle of Cannae", "Cannae"] },
  { id: "zama", label: "Battle of Zama", kind: "battle", span: "202 BCE", image: sceneRome, aliases: ["Battle of Zama", "Zama"] },
  { id: "thermopylae", label: "Battle of Thermopylae", kind: "battle", span: "480 BCE", image: sceneGreece, aliases: ["Battle of Thermopylae", "Thermopylae"] },
  { id: "marathon", label: "Battle of Marathon", kind: "battle", span: "490 BCE", image: sceneGreece, aliases: ["Battle of Marathon", "Marathon"] },
  { id: "gaugamela", label: "Battle of Gaugamela", kind: "battle", span: "331 BCE", image: sceneGreece, aliases: ["Battle of Gaugamela", "Gaugamela"] },
  { id: "hastings", label: "Battle of Hastings", kind: "battle", span: "1066", image: sceneMedieval, aliases: ["Battle of Hastings", "Hastings"] },
  { id: "agincourt", label: "Battle of Agincourt", kind: "battle", span: "1415", image: sceneMedieval, aliases: ["Battle of Agincourt", "Agincourt"] },
  { id: "manzikert", label: "Battle of Manzikert", kind: "battle", span: "1071", image: civByz, aliases: ["Battle of Manzikert", "Manzikert"] },
  { id: "lepanto", label: "Battle of Lepanto", kind: "battle", span: "1571", image: sceneOttoman, aliases: ["Battle of Lepanto", "Lepanto"] },
  { id: "panipat", label: "Battles of Panipat", kind: "battle", span: "1526 · 1556 · 1761", image: sceneMughal, aliases: ["Battle of Panipat", "Panipat"] },
  { id: "plassey", label: "Battle of Plassey", kind: "battle", span: "1757", image: sceneMughal, aliases: ["Battle of Plassey", "Plassey"] },
  { id: "waterloo", label: "Battle of Waterloo", kind: "battle", span: "1815", image: figNapoleon, aliases: ["Battle of Waterloo", "Waterloo"] },
  { id: "austerlitz", label: "Battle of Austerlitz", kind: "battle", span: "1805", image: figNapoleon, aliases: ["Battle of Austerlitz", "Austerlitz"] },
  { id: "sekigahara", label: "Battle of Sekigahara", kind: "battle", span: "1600", image: sceneJapan, aliases: ["Battle of Sekigahara", "Sekigahara"] },
  { id: "cajamarca", label: "Battle of Cajamarca", kind: "battle", span: "1532", image: sceneInca, aliases: ["Battle of Cajamarca", "Cajamarca"] },
];

const PLACES: Entity[] = [
  { id: "constantinople", label: "Constantinople", kind: "place", span: "330 — 1453", image: civByz, aliases: ["Constantinople", "Hagia Sophia", "Istanbul"] },
  { id: "alexandria", label: "Alexandria", kind: "place", span: "331 BCE —", image: sceneEgypt, aliases: ["Library of Alexandria", "Alexandria"] },
  { id: "athens", label: "Athens", kind: "place", span: "c. 1400 BCE —", image: sceneGreece, aliases: ["Acropolis", "Athens"] },
  { id: "sparta", label: "Sparta", kind: "place", span: "c. 900 — 192 BCE", image: sceneGreece, aliases: ["Spartans", "Sparta"] },
  { id: "carthage", label: "Carthage", kind: "place", span: "c. 814 — 146 BCE", image: sceneRome, aliases: ["Carthaginians", "Carthage"] },
  { id: "machu-picchu", label: "Machu Picchu", kind: "place", span: "c. 1450", image: sceneInca, aliases: ["Machu Picchu", "Cusco", "Cuzco"] },
  { id: "tenochtitlan", label: "Tenochtitlan", kind: "place", span: "1325 — 1521", image: sceneMaya, aliases: ["Tenochtitlan", "Tenochtitlán"] },
  { id: "tikal", label: "Tikal", kind: "place", span: "c. 300 — 900", image: sceneMaya, aliases: ["Chichen Itza", "Palenque", "Tikal"] },
  { id: "baghdad", label: "Baghdad", kind: "place", span: "762 — 1258", image: heroHall, aliases: ["House of Wisdom", "Baghdad"] },
  { id: "samarkand", label: "Samarkand", kind: "place", span: "c. 700 BCE —", image: sceneMughal, aliases: ["Samarkand", "Silk Road"] },
  { id: "kyoto", label: "Kyoto", kind: "place", span: "794 — 1868", image: sceneJapan, aliases: ["Heian-kyo", "Edo", "Kyoto"] },
  { id: "persepolis", label: "Persepolis", kind: "place", span: "c. 515 — 330 BCE", image: heroHall, aliases: ["Achaemenid Empire", "Persian Empire", "Persepolis"] },
  { id: "babylon", label: "Babylon", kind: "place", span: "c. 1894 — 539 BCE", image: heroHall, aliases: ["Mesopotamia", "Babylonian", "Babylon"] },
  { id: "jerusalem", label: "Jerusalem", kind: "place", span: "c. 3000 BCE —", image: sceneMedieval, aliases: ["Jerusalem"] },
  { id: "timbuktu", label: "Timbuktu", kind: "place", span: "c. 1100 —", image: heroHall, aliases: ["Mali Empire", "Timbuktu"] },
  { id: "angkor", label: "Angkor", kind: "place", span: "802 — 1431", image: sceneMaurya, aliases: ["Angkor Wat", "Khmer Empire", "Angkor"] },
];

export const ENTITIES: Entity[] = [...CIVS, ...FIGURES, ...BATTLES, ...PLACES];

const KIND_LABEL: Record<EntityKind, string> = {
  civilization: "Exhibition",
  figure: "Portrait",
  battle: "Reconstruction",
  place: "Site",
};

export function kindLabel(kind: EntityKind) {
  return KIND_LABEL[kind];
}

/** Default question used when an entity has no dedicated destination. */
export function entityAsk(e: Entity): string {
  if (e.ask) return e.ask;
  if (e.kind === "battle") return `Reconstruct ${e.label} (${e.span}): forces, terrain, decisions, outcome and consequences.`;
  if (e.kind === "place") return `Take me to ${e.label} — what was it like, who lived there, and why did it matter?`;
  if (e.kind === "figure") return `Give me the historical dossier on ${e.label}.`;
  return `Give me the full historical dossier on ${e.label}.`;
}

type AliasEntry = { alias: string; entity: Entity };

const ALIASES: AliasEntry[] = ENTITIES.flatMap((entity) =>
  entity.aliases.map((alias) => ({ alias, entity })),
).sort((a, b) => b.alias.length - a.alias.length);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MATCHER = new RegExp(`\\b(${ALIASES.map((a) => escape(a.alias)).join("|")})\\b`, "gi");

const BY_ALIAS = new Map<string, Entity>(ALIASES.map((a) => [a.alias.toLowerCase(), a.entity]));

export type TextSegment = { text: string; entity?: Entity };

/** Split a run of prose into plain text and clickable entity mentions. */
export function segmentText(text: string): TextSegment[] {
  const out: TextSegment[] = [];
  let last = 0;
  MATCHER.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = MATCHER.exec(text))) {
    const entity = BY_ALIAS.get(m[0].toLowerCase());
    if (!entity) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], entity });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Entities mentioned in a body of text, most-mentioned first, deduped. */
export function detectEntities(text: string, limit = 6): Entity[] {
  const counts = new Map<string, { entity: Entity; n: number }>();
  MATCHER.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = MATCHER.exec(text))) {
    const entity = BY_ALIAS.get(m[0].toLowerCase());
    if (!entity) continue;
    const hit = counts.get(entity.id);
    if (hit) hit.n += 1;
    else counts.set(entity.id, { entity, n: 1 });
  }
  return [...counts.values()]
    .sort((a, b) => b.n - a.n)
    .map((v) => v.entity)
    .slice(0, limit);
}
