import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const MODEL = "google/gemini-3-flash-preview";
const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

const SYSTEM_BASE = `You are the HistoryVerse AI historian: a rigorous, evidence-first analyst trained in political history, economic history, military history, historiography, and social science.

Your rules:
- Distinguish clearly between (a) established historical fact, (b) scholarly interpretation, (c) model-based projection, and (d) speculation. Label each in-line.
- Cite named sources whenever possible: authors, works, approximate dates, archives, universities. When a specific source cannot be given, state that instead of inventing one.
- Never fabricate specific quotes, exact dates, or attributions.
- When historians disagree, present competing interpretations side-by-side.
- Use structured markdown with headings, bullet lists, and tables where useful.
- Be intellectually honest. Hedge uncertainty. Name the key variables that would change your answer.`;

async function callLovableAi(messages: Array<{ role: string; content: string }>, opts?: { json?: boolean }) {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("LOVABLE_API_KEY missing");
  const body: Record<string, unknown> = { model: MODEL, messages };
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
  "sources": [{ "kind": "book|paper|primary|archive", "citation": "Author, Title (Year). Publisher.", "relevance": "why this source informs the analysis" }]
}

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

/** Every answer ends with clickable one-click follow-ups the reader can fire without typing. */
const FOLLOWUP_RULE = `

ALWAYS end every reply with a single final line in exactly this format, and nothing after it:
[[FOLLOWUPS]] question one || question two || question three || question four
Rules for that line: 3–4 short, specific, genuinely useful next questions that follow from what you just said (e.g. "What did Rome look like at its peak?", "How powerful was its army?", "What caused its fall?"). Each under 60 characters. Never repeat the user's question. Never add commentary around the line.`;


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

    const messages = [
      { role: "system", content: chatSystem(data.mode, data.subject) + FOLLOWUP_RULE },
      ...(history ?? []).map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: data.message },
    ];

    const reply = await callLovableAi(messages);

    await supabase.from("chat_messages").insert({ thread_id: threadId, user_id: userId, role: "assistant", content: reply });
    await supabase.from("chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);

    return { threadId, reply };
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
