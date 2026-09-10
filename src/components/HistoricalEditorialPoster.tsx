import SakuraEditorialPoster, {
  type SakuraEditorialTone,
} from "@/components/ui/sakura-editorial-poster";
import { EXHIBITS, type Exhibit } from "@/data/exhibits";

import civByzantium from "@/assets/civ-byzantium.jpg";
import civEgypt from "@/assets/civ-egypt.jpg";
import civRome from "@/assets/civ-rome.jpg";
import figAkbar from "@/assets/fig-akbar.jpg";
import figAlexander from "@/assets/fig-alexander.jpg";
import figAshoka from "@/assets/fig-ashoka.jpg";
import figCaesar from "@/assets/fig-caesar.jpg";
import figCleopatra from "@/assets/fig-cleopatra.jpg";

const EXTRA_IMAGES: Record<string, string[]> = {
  rome: [civRome, figCaesar],
  egypt: [civEgypt, figCleopatra],
  greece: [figAlexander],
  maurya: [figAshoka],
  mughal: [figAkbar],
  byzantium: [civByzantium],
};

const SUBJECT_ALIASES: Record<string, string[]> = {
  rome: ["roman empire", "ancient rome", "roman republic", "romans", "rome"],
  egypt: ["ancient egypt", "egyptian", "egypt", "pharaoh", "pharaonic"],
  greece: ["classical greece", "ancient greece", "greek", "athens", "sparta"],
  maurya: ["maurya empire", "mauryan empire", "maurya", "ashoka", "chandragupta"],
  mughal: ["mughal empire", "mughals", "mughal", "akbar", "shah jahan"],
  ottoman: ["ottoman empire", "ottomans", "ottoman"],
  maya: ["maya civilization", "mayan civilization", "maya", "mayan"],
  inca: ["inca empire", "incan empire", "inca", "incan"],
  china: ["imperial china", "ancient china", "chinese empire", "china", "qin", "han dynasty"],
  japan: ["feudal japan", "samurai japan", "tokugawa", "sengoku", "samurai", "japan"],
  "medieval-europe": ["medieval europe", "middle ages", "feudal europe", "medieval"],
  byzantium: ["byzantine empire", "byzantium", "eastern roman empire"],
};

const KEYWORDS: Record<string, [string, string, string]> = {
  rome: ["Power", "Republic", "Legacy"],
  egypt: ["Nile", "Pharaoh", "Eternity"],
  greece: ["Polis", "Reason", "War"],
  maurya: ["Empire", "Dharma", "Ashoka"],
  mughal: ["Court", "Empire", "Culture"],
  ottoman: ["Sultan", "Frontier", "Continuity"],
  maya: ["Cities", "Calendar", "Sky"],
  inca: ["Andes", "Roads", "Empire"],
  china: ["Dynasty", "State", "Continuity"],
  japan: ["Shogun", "Samurai", "Order"],
  "medieval-europe": ["Faith", "Fealty", "Kingdoms"],
  byzantium: ["Rome", "Faith", "Constantinople"],
};

const TONES: SakuraEditorialTone[] = ["imperial", "archive", "sandstone", "midnight"];

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function hash(value: string) {
  let result = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    result ^= value.charCodeAt(i);
    result = Math.imul(result, 16777619);
  }
  return Math.abs(result >>> 0);
}

function findBySlug(slug: string): Exhibit | undefined {
  return EXHIBITS.find((exhibit) => exhibit.slug === slug);
}

export function findEditorialExhibit(subject?: string): Exhibit | undefined {
  if (!subject) return undefined;
  const query = normalize(subject);
  if (!query) return undefined;

  const direct = EXHIBITS.find((exhibit) => {
    const name = normalize(exhibit.name);
    const slug = normalize(exhibit.slug);
    return query === name || query === slug || query.includes(name);
  });
  if (direct) return direct;

  for (const [slug, aliases] of Object.entries(SUBJECT_ALIASES)) {
    if (aliases.some((alias) => query.includes(normalize(alias)))) {
      return findBySlug(slug);
    }
  }

  return undefined;
}

function firstSentence(value: string, max = 250) {
  const clean = value.replace(/\s+/g, " ").trim();
  const sentence = clean.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() ?? clean;
  return sentence.slice(0, max);
}

export function HistoricalEditorialPoster({
  exhibit,
  subject,
  headline,
  body,
  variationKey,
  height = "178vh",
  preview = false,
  forceProgress,
  className,
}: {
  exhibit?: Exhibit;
  subject?: string;
  headline?: string;
  body?: string;
  variationKey: string;
  height?: string;
  preview?: boolean;
  forceProgress?: number;
  className?: string;
}) {
  const selected = exhibit ?? findEditorialExhibit(subject);
  if (!selected) return null;

  // Every answer/navigation supplies a different variationKey. The chosen image
  // and palette therefore vary while staying inside the subject's approved,
  // bundled HistoryVerse asset pool.
  const seed = hash(`${selected.slug}:${variationKey}`);
  const imagePool = [selected.image, ...(EXTRA_IMAGES[selected.slug] ?? [])];
  const sceneSrc = imagePool[seed % imagePool.length]!;
  const tone = TONES[Math.floor(seed / Math.max(1, imagePool.length)) % TONES.length]!;
  const keywordSet = KEYWORDS[selected.slug] ?? ["Archive", "History", "Legacy"];
  const origin = selected.sections.find((section) => section.label === "Origins")?.body;
  const copy = firstSentence(body || origin || selected.tagline);

  return (
    <SakuraEditorialPoster
      title={selected.name}
      keywords={keywordSet.map((label) => ({ label }))}
      headline={headline || selected.tagline}
      body={copy}
      subheadline={selected.metadata}
      footerLeft="HistoryVerse"
      footerCenter={selected.span}
      footerRight={selected.region}
      sceneSrc={sceneSrc}
      sceneAlt={`${selected.name} — ${selected.tagline}`}
      foregroundSrc={null}
      height={height}
      preview={preview}
      forceProgress={forceProgress}
      tone={tone}
      className={className}
    />
  );
}

export default HistoricalEditorialPoster;
