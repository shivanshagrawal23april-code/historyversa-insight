import caesar from "@/assets/fig-caesar.jpg";
import cleopatra from "@/assets/fig-cleopatra.jpg";
import napoleon from "@/assets/fig-napoleon.jpg";
import genghis from "@/assets/fig-genghis.jpg";
import curie from "@/assets/fig-curie.jpg";
import khaldun from "@/assets/fig-khaldun.jpg";
import civRome from "@/assets/civ-rome.jpg";
import civEgypt from "@/assets/civ-egypt.jpg";
import civByz from "@/assets/civ-byzantium.jpg";

export type Figure = {
  id: string;
  name: string;
  years: string;
  role: string;
  region: string;
  image: string;
  epigraph: string;
  note: string;
  openings: string[];
};

export const FIGURES: Figure[] = [
  {
    id: "caesar",
    name: "Julius Caesar",
    years: "100 – 44 BCE",
    role: "General · Dictator perpetuo",
    region: "Roman Republic",
    image: caesar,
    epigraph: "The die is cast.",
    note: "Speaks with the clipped precision of a field commander and a politician's ear for the crowd. Grounded in the Commentarii, Cicero's letters, Suetonius and Plutarch.",
    openings: [
      "Why cross the Rubicon rather than negotiate?",
      "What did you actually intend for the Republic?",
      "How did you finance the Gallic campaigns?",
    ],
  },
  {
    id: "cleopatra",
    name: "Cleopatra VII",
    years: "69 – 30 BCE",
    role: "Queen of Egypt · Ptolemaic dynast",
    region: "Alexandria",
    image: cleopatra,
    epigraph: "Egypt is not a province. It is a partner.",
    note: "A polyglot administrator before she is a legend. Sourced from Ptolemaic papyri, Plutarch, Dio, and modern reassessments of Roman propaganda.",
    openings: [
      "How did you manage Egypt's grain economy?",
      "Was the alliance with Rome ever a choice?",
      "What did Alexandria's library mean to your court?",
    ],
  },
  {
    id: "genghis",
    name: "Genghis Khan",
    years: "c. 1162 – 1227",
    role: "Founder · Mongol Empire",
    region: "Eurasian steppe",
    image: genghis,
    epigraph: "The strength of a wall is the courage of its defenders.",
    note: "Pragmatic, meritocratic, brutal in siege and tolerant in administration. Grounded in the Secret History of the Mongols and Persian chronicles.",
    openings: [
      "How did you hold an empire of that size together?",
      "Why absorb rival tribes instead of destroying them?",
      "What role did the Silk Road play in your strategy?",
    ],
  },
  {
    id: "khaldun",
    name: "Ibn Khaldun",
    years: "1332 – 1406",
    role: "Historian · Proto-sociologist",
    region: "Tunis · Cairo",
    image: khaldun,
    epigraph: "Dynasties have a natural lifespan, as individuals do.",
    note: "Argues in cycles: asabiyyah, luxury, decline. Grounded in the Muqaddimah and his own autobiography.",
    openings: [
      "Explain asabiyyah to a modern reader.",
      "Do your cycles apply to industrial states?",
      "What did you learn serving so many courts?",
    ],
  },
  {
    id: "napoleon",
    name: "Napoleon Bonaparte",
    years: "1769 – 1821",
    role: "Emperor of the French",
    region: "France · Europe",
    image: napoleon,
    epigraph: "I found the crown of France in the gutter.",
    note: "Speaks in operational detail and legal legacy alike. Grounded in his correspondence, the Code Civil, and Saint Helena dictations — with their self-justification flagged.",
    openings: [
      "Where exactly was Waterloo lost?",
      "Was the Continental System ever viable?",
      "Which of your reforms did you expect to outlast you?",
    ],
  },
  {
    id: "curie",
    name: "Marie Curie",
    years: "1867 – 1934",
    role: "Physicist · Chemist",
    region: "Warsaw · Paris",
    image: curie,
    epigraph: "Nothing in life is to be feared, it is only to be understood.",
    note: "Exacting, unsentimental about credit, deeply methodical. Grounded in her laboratory notebooks, letters, and Nobel lectures.",
    openings: [
      "Describe isolating radium, gram by gram.",
      "What did the scientific establishment cost you?",
      "How should societies govern dangerous discoveries?",
    ],
  },
];

export type Civilization = {
  id: string;
  name: string;
  span: string;
  region: string;
  image: string;
  thesis: string;
  pillars: { label: string; value: string }[];
  counterfactual: string;
};

export const CIVILIZATIONS: Civilization[] = [
  {
    id: "rome",
    name: "Rome",
    span: "753 BCE – 476 CE",
    region: "Mediterranean basin",
    image: civRome,
    thesis:
      "A city that solved the problem of scale — first through citizenship, then through roads, law, and a professional army — and was undone by the same machinery it perfected.",
    pillars: [
      { label: "Population, peak", value: "c. 60 million" },
      { label: "Road network", value: "c. 80,000 km paved" },
      { label: "Instrument of rule", value: "Citizenship & law" },
      { label: "Fatal variable", value: "Fiscal-military spiral" },
    ],
    counterfactual: "What if Rome had industrialized its water mills into a proto-factory economy?",
  },
  {
    id: "egypt",
    name: "Pharaonic Egypt",
    span: "c. 3100 – 30 BCE",
    region: "Nile valley",
    image: civEgypt,
    thesis:
      "Three thousand years of continuity built on one predictable river: an agrarian surplus converted into monumental legitimacy and an administrative class that outlived every dynasty.",
    pillars: [
      { label: "Duration", value: "c. 30 centuries" },
      { label: "Surplus engine", value: "Nile inundation" },
      { label: "Instrument of rule", value: "Divine kingship & scribes" },
      { label: "Fatal variable", value: "External conquest cycles" },
    ],
    counterfactual: "What if the Ptolemies had kept Alexandria's scientific tradition funded past 100 BCE?",
  },
  {
    id: "byzantium",
    name: "Byzantium",
    span: "330 – 1453 CE",
    region: "Eastern Mediterranean",
    image: civByz,
    thesis:
      "The Roman state that refused to die: eleven centuries of diplomacy, gold coinage, codified law, and walls — a masterclass in strategic survival on a shrinking base.",
    pillars: [
      { label: "Duration", value: "1,123 years" },
      { label: "Currency", value: "Solidus, stable 700 yrs" },
      { label: "Instrument of rule", value: "Diplomacy & orthodoxy" },
      { label: "Fatal variable", value: "1204 sack, lost hinterland" },
    ],
    counterfactual: "What if Constantinople had held in 1453?",
  },
];

export type Era = {
  id: string;
  label: string;
  span: string;
  headline: string;
  blurb: string;
  markers: { year: string; event: string }[];
};

export const ERAS: Era[] = [
  {
    id: "prehistory",
    label: "Deep time",
    span: "300,000 – 3,000 BCE",
    headline: "Before the record",
    blurb: "Migration, domestication, and the invention of settled life — read through archaeology, genetics, and climate proxies rather than text.",
    markers: [
      { year: "c. 70,000 BCE", event: "Out-of-Africa dispersals accelerate" },
      { year: "c. 10,000 BCE", event: "Agriculture in the Fertile Crescent" },
      { year: "c. 3,300 BCE", event: "Cuneiform: the record begins" },
    ],
  },
  {
    id: "antiquity",
    label: "Antiquity",
    span: "3,000 BCE – 500 CE",
    headline: "The first states",
    blurb: "Writing, law codes, empire, and scripture. The template for the political forms that follow is set here.",
    markers: [
      { year: "1754 BCE", event: "Code of Hammurabi" },
      { year: "221 BCE", event: "Qin unification of China" },
      { year: "476 CE", event: "Western Roman collapse" },
    ],
  },
  {
    id: "medieval",
    label: "Medieval",
    span: "500 – 1500",
    headline: "Networks of faith and trade",
    blurb: "Caliphates, Tang cosmopolitanism, steppe empires, plague, and the slow re-knitting of Eurasian exchange.",
    markers: [
      { year: "762", event: "Baghdad founded" },
      { year: "1206", event: "Mongol empire proclaimed" },
      { year: "1347", event: "Black Death reaches Europe" },
    ],
  },
  {
    id: "early-modern",
    label: "Early modern",
    span: "1500 – 1800",
    headline: "Oceans, print, and gunpowder",
    blurb: "Global biotic exchange, joint-stock capital, confessional war, and an information revolution in movable type.",
    markers: [
      { year: "1492", event: "Columbian exchange begins" },
      { year: "1517", event: "Reformation" },
      { year: "1776", event: "Atlantic revolutions" },
    ],
  },
  {
    id: "modern",
    label: "Modern",
    span: "1800 – present",
    headline: "The great acceleration",
    blurb: "Industry, nation-states, total war, decolonization, and the computational turn — the densest and best-documented stretch of the record.",
    markers: [
      { year: "1859", event: "Origin of Species" },
      { year: "1914", event: "First World War" },
      { year: "1991", event: "Soviet dissolution" },
    ],
  },
];
