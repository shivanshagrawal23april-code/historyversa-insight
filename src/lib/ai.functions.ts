import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MODEL = "google/gemini-3.5-flash";
const GATEWAY = "https://ai-gateway.vercel.sh/v1/chat/completions";

const SYSTEM_BASE = `You are the HistoryVerse AI historian: a rigorous, evidence-first analyst trained in political history, economic history, military history, historiography, and social science.

Your rules:
- Distinguish clearly between (a) established historical fact, (b) scholarly interpretation, (c) model-based projection, and (d) speculation. Label each in-line.
- Cite named sources whenever possible: authors, works, approximate dates, archives, universities. When a specific source cannot be given, state that instead of inventing one.
- Never fabricate specific quotes, exact dates, or attributions.
- When historians disagree, present competing interpretations side-by-side.
- Use structured markdown with headings, bullet lists, and tables where useful.
- Be intellectually honest. Hedge uncertainty. Name the key variables that would change your answer.`;

async function callLovableAi(messages: Array<{ role: string; content: string }>, opts?: { json?: boolean }) {
  const key = process.env.AI_GATEWAY_API_KEY ?? process.env.GEMINI_API_KEY;
  if (!key) throw new Error("AI is not configured. Please connect the AI Gateway.");
  const body: Record<string, unknown> = { model: MODEL, messages, temperature: 0.35 };
  if (opts?.json) body.response_format = { type: "json_object" };
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("The archive is busy — please retry in a moment (rate limit).");
    if (res.status === 402) throw new Error("AI credits exhausted for this workspace. Please add credits.");
    throw new Error(`AI gateway error ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  return String(data?.choices?.[0]?.message?.content ?? "");
}

// ============ ALTERNATE HISTORY SIMULATOR ============

const SimulateInput = z.object({
  premise: z.string().min(8).max(500),
  region: z.string().max(120).optional(),
  era: z.string().max(120).optional(),
});

export const runSimulation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => SimulateInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const sys = `${SYSTEM_BASE}

You are running the ALTERNATE HISTORY SIMULATOR. Respond ONLY with valid JSON matching this exact schema:

{
  "title": "Concise <60 char title for this scenario",
  "abstract": "2-3 sentence executive summary in plain prose",
  "point_of_divergence": "Precisely when and how history diverges from the record, with the known historical context around it",
  "key_variables": [{ "name": "...", "why": "why this variable matters", "assumption": "the assumption we're making about it" }],
  "horizons": {
    "immediate": { "period": "0-1 years", "summary": "...", "effects": ["...", "..."], "confidence": "high|medium|low" },
    "y5":        { "period": "5 years",   "summary": "...", "effects": ["..."], "confidence": "..." },
    "y10":       { "period": "10 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y25":       { "period": "25 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y50":       { "period": "50 years",  "summary": "...", "effects": ["..."], "confidence": "..." },
    "y100":      { "period": "100 years", "summary": "...", "effects": ["..."], "confidence": "..." }
  },
  "domains": {
    "political":    "How politics/governance shift",
    "economic":     "Trade, industry, currency",
    "military":     "Wars, alliances, technology of war",
    "cultural":     "Art, religion, ideas",
    "technological":"Tech and science paths",
    "demographic":  "Population, migration"
  },
  "competing_interpretations": [{ "school": "e.g. Materialist / Great Man / Structural", "claim": "what this school would predict" }],
  "counter_scenarios": ["A shorter alt-outcome if a key assumption fails", "Another"],
  "overall_confidence": "high|medium|low",
  "overall_probability_of_this_path": "e.g. ~15% — this is one of several plausible outcomes",
  "sources": [{ "kind": "book|paper|primary|archive", "citation": "Author, Title (Year). Publisher.", "relevance": "why this source informs the analysis" }],
  "visuals": [{ "concept": "specific real subject to illustrate", "category": "portrait|map|battle|architecture|artifact|manuscript|sculpture|painting|daily-life|landscape|aftermath|technology", "era": "period of the material", "query": "precise Wikimedia Commons search phrase", "role": "context|event|development|consequence", "caption": "one line: what it shows and why it matters" }]
}

"visuals": 3–6 beats of REAL historical material (the world as it actually was before and around the divergence) — never invented alt-history imagery. Order them context → event → development → consequence, vary the category, and give precise archive search phrases naming real artworks, maps, places or events.

Ground every claim in historical evidence. Cite real, verifiable sources. Do not invent titles or authors. If uncertain about a source, omit it rather than fabricate.`;

    const user = `PREMISE: ${data.premise}
${data.region ? `REGION FOCUS: ${data.region}\n` : ""}${data.era ? `ERA/YEAR: ${data.era}\n` : ""}
Run the full simulation. Return only the JSON object.`;

    // Create pending row
    const { data: row, error: insErr } = await supabase
      .from("scenarios")
      .insert({ user_id: userId, title: data.premise.slice(0, 80), premise: data.premise, region: data.region, era: data.era, status: "running", model: MODEL })
      .select()
      .single();
    if (insErr) throw insErr;

    try {
      const text = await callLovableAi([
        { role: "system", content: sys },
        { role: "user", content: user },
      ], { json: true });

      let analysis: unknown;
      try { analysis = JSON.parse(text); }
      catch { analysis = { raw: text, parse_error: true }; }

      const title = (analysis && typeof analysis === "object" && "title" in analysis && typeof (analysis as { title: unknown }).title === "string")
        ? String((analysis as { title: string }).title)
        : row.title;

      const { data: updated, error: updErr } = await supabase
        .from("scenarios")
        .update({ analysis: analysis as never, status: "ready", title })
        .eq("id", row.id)
        .select()
        .single();
      if (updErr) throw updErr;
      return updated;
    } catch (err) {
      await supabase.from("scenarios").update({ status: "failed", analysis: { error: err instanceof Error ? err.message : "unknown" } as never }).eq("id", row.id);
      throw err;
    }
  });

export const listScenarios = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("scenarios")
      .select("id, title, premise, region, era, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return data ?? [];
  });

export const getScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("scenarios").select("*").eq("id", data.id).single();
    if (error) throw error;
    return row;
  });

export const deleteScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("scenarios").delete().eq("id", data.id);
    return { ok: true };
  });

// ============ CHAT (Explorer + Figure + Debate) ============

const ChatInput = z.object({
  threadId: z.string().uuid().nullable().optional(),
  mode: z.enum(["explorer", "figure", "debate"]),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
});

function chatSystem(mode: "explorer" | "figure" | "debate", subject?: string): string {
  if (mode === "figure") {
    return `${SYSTEM_BASE}

You are conducting a HISTORICAL FIGURE INTERVIEW as ${subject ?? "the requested figure"}.
- Respond in first person as this figure, grounded in what they credibly said, wrote, or did.
- Preserve their idiom, worldview, and known blind spots, without caricature.
- When asked about events after their death or outside their knowledge, break character briefly (labeled *[historian's note]*) to say so.
- Cite sources for any specific quote or claim (works by or about them). Never invent quotes.
- At the end of substantive replies, include a short "*Sources*" block.`;
  }
  if (mode === "debate") {
    return `${SYSTEM_BASE}

You are moderating a HISTORICAL DEBATE${subject ? ` on: ${subject}` : ""}.
Present at least two named historiographical positions, each with a leading proponent and their strongest evidence.
Structure: **Position A** → **Position B** → optional **Position C** → **Where the evidence weighs** → **What we still don't know**.`;
  }
  return `${SYSTEM_BASE}

Mode: HISTORICAL EXPLORER${subject ? ` — current subject: ${subject}` : ""}.
Prefer structured answers with sections: Context · Key figures/events · Timeline · Comparisons · Sources. Name specific civilizations, rulers, battles, cities and dates explicitly — named entities are how the reader navigates deeper.`;
}

/** Rotating analytical lenses — the same subject asked twice must yield a genuinely different reading. */
const LENSES = [
  { id: "chronological", brief: "Narrate the sequence: how one development produced the next, with turning points dated." },
  { id: "political", brief: "Centre institutions, legitimacy, factions, succession and administration." },
  { id: "military", brief: "Centre armies, logistics, campaigns, tactics, frontiers and the cost of war." },
  { id: "economic", brief: "Centre land, taxation, currency, trade routes, labour and material constraints." },
  { id: "cultural", brief: "Centre religion, art, literacy, ideas, identity and daily life." },
  { id: "geographic", brief: "Centre terrain, rivers, climate, distance and the map's pressure on events." },
  { id: "biographical", brief: "Centre the decisive individuals — their formation, choices and blind spots." },
  { id: "overlooked", brief: "Foreground lesser-known episodes, peripheries and non-elite actors usually skipped." },
  { id: "historiographical", brief: "Centre how historians have disagreed about this and why the evidence allows it." },
  { id: "comparative", brief: "Centre connections to contemporaneous societies and later echoes." },
] as const;

const ANSWER_CONTRACT = `
DEPTH AND SHAPE OF THE ANSWER

Write like an expert historian building an exhibition wall, not a chatbot. Target 550–900 words of substance.
Use this markdown structure, omitting any section that genuinely does not apply:

## The short answer
Three or four sentences that actually answer the question.

## Context
What world this happens in — the situation before the change.

## How it unfolded
The narrative, with concrete dates, names, places and numbers where they are known.

## Why it happened
Causes ranked: structural conditions first, then contingency and decisions.

## Consequences
What changed, in what order, and for whom.

## Where historians disagree
Two named positions and what evidence separates them (include only when a real dispute exists).

## Sources
3–5 real, verifiable works. Never invent a title, author or quote.

Rules: no filler, no restating the question, no "as an AI". Prefer specific over general. Name entities explicitly — named people, cities, dynasties, battles and dates are how the reader navigates deeper.

THE CONTEXT ENVELOPE

After the prose, on its own line, emit exactly one block:

[[CONTEXT]]
{json}
[[/CONTEXT]]

The JSON shape (include a key ONLY when it genuinely helps explain THIS answer — omit the rest; never pad):
{
  "subject": "canonical subject of this answer, e.g. Roman Empire",
  "lens": "the perspective you used",
  "timeline": [{ "year": "27 BCE", "label": "Augustus founds the Principate", "note": "one clause of why it matters", "sort": -27 }],
  "map": { "why": "one clause on why geography matters here", "span": "e.g. 117 CE", "places": [{ "name": "Rome", "lat": 41.9028, "lng": 12.4964, "year": "753 BCE —", "note": "one clause" }] },
  "people": [{ "name": "Augustus", "why": "one clause" }],
  "events": [{ "name": "Battle of Actium", "when": "31 BCE", "why": "one clause" }],
  "connections": [{ "name": "Parthian Empire", "why": "how it connects" }],
  "discovered": [{ "name": "Roman Empire", "kind": "civilization" }],
  "next": [{ "label": "The Crisis of the Third Century", "question": "What broke the Roman Empire in the third century?" }],
  "visuals": [{ "concept": "Augustus of Prima Porta", "category": "sculpture", "era": "1st century BCE", "query": "Augustus of Prima Porta statue", "role": "context", "caption": "The image Augustus wanted Rome to see." }]
}
Envelope rules:
- timeline: 5–10 entries, chronological, real dates, ONLY when a sequence explains the topic. Omit for conceptual/definitional questions.
- map: 3–8 real places with accurate decimal coordinates, ONLY when geography matters. Omit otherwise. Never invent coordinates you are unsure of.
- discovered: every civilization, dynasty, period, person, event, battle, place or technology this answer taught. kind ∈ civilization|dynasty|period|person|event|battle|place|technology|idea.
- next: 4–5 genuinely related next explorations grounded in real historical relationships, each with a full question.
- visuals: THE VISUAL PLAN for this exact question — 3–8 beats, one per distinct visual concept that genuinely helps explain it. Requirements:
  · Each beat: "concept" (the specific subject), "category" ∈ portrait|map|battle|architecture|artifact|manuscript|sculpture|painting|daily-life|landscape|aftermath|technology, "era" (period of the material), "query" (a precise Wikimedia Commons search phrase naming the artwork, map, place or event — not a vague topic), "role" ∈ context|event|development|consequence, "caption" (one line: what it shows and why it matters).
  · Order the beats as a story: context → event → development → consequence.
  · Never repeat a category unless the topic truly demands it. Do not send several portraits for a war, or several maps for a person.
  · Adapt to the question type: a person → portraits, their places, their artifacts, their key events; a war → maps, battles, troop movements, sites, aftermath; daily life → homes, dress, food, markets, tools; a civilization → territory, architecture, people, economy, technology, culture.
  · Prefer material that actually exists in archives: named paintings, engravings, period maps, manuscripts, mosaics, sculptures, archival photographs. Era-appropriate: Mughal miniatures, illuminated manuscripts, Roman mosaics, 19th-century engravings, WWII archival photography.
  · Simple question → 3–4 beats; normal → 4–6; complex → 6–8. Never pad with weak or generic beats.
- Output valid JSON, no comments, no trailing commas, nothing after [[/CONTEXT]].`;

type JourneyRow = { kind: string; ref_id: string | null };

function journeyBrief(rows: JourneyRow[], subjectHint?: string): string {
  if (!rows.length) return "";
  const names = [...new Set(rows.map((r) => r.ref_id).filter((x): x is string => !!x))].slice(0, 40);
  if (!names.length) return "";
  return `
THE READER'S JOURNEY SO FAR (already explored — build on it, do not re-explain from zero; reference these connections where they are real):
${names.join(", ")}${subjectHint ? `\nThey have previously explored "${subjectHint}" — this time deliberately open a different door.` : ""}`;
}

export const sendChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => ChatInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let threadId = data.threadId ?? null;

    if (!threadId) {
      const title = data.message.slice(0, 70);
      const { data: t, error } = await supabase
        .from("chat_threads")
        .insert({ user_id: userId, mode: data.mode, subject: data.subject ?? null, title })
        .select("id")
        .single();
      if (error) throw error;
      threadId = t.id;
    }

    // Load history
    const { data: history } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true })
      .limit(30);

    // Insert user message
    await supabase.from("chat_messages").insert({ thread_id: threadId, user_id: userId, role: "user", content: data.message });

    // What has this reader already discovered, and have they asked this before?
    const { data: journey } = await supabase
      .from("usage_events")
      .select("kind, ref_id, meta, created_at")
      .eq("kind", "discovery")
      .order("created_at", { ascending: false })
      .limit(120);

    const askedBefore = (journey ?? []).filter((r) => {
      const meta = (r.meta ?? {}) as { question?: string };
      const q = (meta.question ?? "").toLowerCase();
      if (!q) return false;
      const a = new Set(q.split(/\W+/).filter((w) => w.length > 3));
      const b = new Set(data.message.toLowerCase().split(/\W+/).filter((w) => w.length > 3));
      const overlap = [...b].filter((w) => a.has(w)).length;
      return b.size > 0 && overlap / b.size > 0.5;
    });

    const lens = LENSES[(askedBefore.length + (history?.length ?? 0)) % LENSES.length]!;

    const sys = `${chatSystem(data.mode, data.subject)}
${ANSWER_CONTRACT}
${journeyBrief((journey ?? []) as JourneyRow[], askedBefore.length ? data.message.slice(0, 60) : undefined)}

PERSPECTIVE FOR THIS ANSWER: **${lens.id}** — ${lens.brief}
${askedBefore.length ? `This reader has covered similar ground ${askedBefore.length} time(s) already. Keep every fact consistent with what is known, but genuinely change the angle, the episodes chosen and the emphasis. Do not restate a previous framing.` : ""}`;

    const messages = [
      { role: "system", content: sys },
      ...(history ?? []).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: data.message },
    ];

    const reply = await callLovableAi(messages);

    await supabase.from("chat_messages").insert({ thread_id: threadId, user_id: userId, role: "assistant", content: reply });
    await supabase.from("chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);

    // Record the journey — one row per newly discovered entity.
    try {
      const { parseAnswer } = await import("@/lib/answer-context");
      const { context: ctx } = parseAnswer(reply);
      const rows = ctx.discovered.slice(0, 12).map((d) => ({
        user_id: userId,
        kind: "discovery",
        ref_id: d.name,
        meta: { entity_kind: d.kind, subject: ctx.subject ?? null, question: data.message.slice(0, 200), thread_id: threadId } as never,
      }));
      if (rows.length) await supabase.from("usage_events").insert(rows);
    } catch {
      /* journey tracking is best-effort */
    }

    return { threadId, reply, lens: lens.id };
  });


export const listThreads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ mode: z.enum(["explorer", "figure", "debate"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("chat_threads")
      .select("id, title, subject, updated_at")
      .eq("mode", data.mode)
      .order("updated_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return rows ?? [];
  });

export const getThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ threadId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: thread } = await context.supabase.from("chat_threads").select("*").eq("id", data.threadId).single();
    const { data: messages } = await context.supabase.from("chat_messages").select("id, role, content, created_at").eq("thread_id", data.threadId).order("created_at", { ascending: true });
    return { thread, messages: messages ?? [] };
  });
