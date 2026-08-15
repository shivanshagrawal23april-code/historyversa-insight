import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta/models";

const Input = z.object({
  premise: z.string().min(8).max(500),
  region: z.string().max(120).optional(),
  era: z.string().max(120).optional(),
});

function key() {
  const normalize = (raw: string | undefined) => (raw ?? "")
    .trim()
    .replace(/^GEMINI_API_KEY\s*=\s*/i, "")
    .replace(/^["']|["']$/g, "")
    .trim();
  const candidates = [normalize(process.env.GEMINI_API_KEY), normalize(process.env.history)].filter(Boolean);
  const value = candidates.find((candidate) => candidate.startsWith("AIza")) ?? candidates[0];
  if (!value || !value.startsWith("AIza")) throw new Error("HistoryVerse AI is not configured.");
  return value;
}

const SimulationSchema = z.object({
  title: z.string(),
  abstract: z.string(),
  point_of_divergence: z.string(),
  key_variables: z.array(z.object({ name: z.string(), why: z.string(), assumption: z.string() })).max(8),
  horizons: z.record(z.string(), z.object({ period: z.string(), summary: z.string(), effects: z.array(z.string()), confidence: z.string() })),
  domains: z.record(z.string(), z.string()),
  competing_interpretations: z.array(z.object({ school: z.string(), claim: z.string() })).max(6),
  counter_scenarios: z.array(z.string()).max(5),
  overall_confidence: z.string(),
  overall_probability_of_this_path: z.string(),
  assumptions: z.array(z.object({ label: z.string(), text: z.string(), confidence: z.string() })).max(8),
});

async function callGemini(data: z.infer<typeof Input>) {
  const system = `You are the HistoryVerse Alternate History Simulator. Build a historically constrained counterfactual from one changed premise.\n\nRules:\n- State the real baseline and exact point of divergence.\n- Separate established history from projection.\n- Use causal mechanisms, not fantasy.\n- Include immediate, 5-year, 10-year, 25-year, 50-year and 100-year horizons when meaningful.\n- Give confidence and assumptions.\n- Never invent quotations, sources, statistics or certainty.\n- Return ONLY valid JSON matching the requested schema.`;
  const user = `PREMISE: ${data.premise}\n${data.region ? `REGION: ${data.region}\n` : ""}${data.era ? `ERA/YEAR: ${data.era}\n` : ""}\nReturn JSON with: title, abstract, point_of_divergence, key_variables[{name,why,assumption}], horizons{immediate,y5,y10,y25,y50,y100 each {period,summary,effects[],confidence}}, domains{political,economic,military,cultural,technological,demographic}, competing_interpretations[{school,claim}], counter_scenarios[], overall_confidence, overall_probability_of_this_path, assumptions[{label,text,confidence}].`;

  let lastStatus = 0;
  let lastDetail = "";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key() },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.25, responseMimeType: "application/json", maxOutputTokens: 5000 },
      }),
    });
    lastStatus = response.status;
    if (response.ok) {
      const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
      if (!text) continue;
      const parsed = JSON.parse(text.replace(/^```json\s*/i, "").replace(/\s*```$/i, ""));
      return SimulationSchema.parse(parsed);
    }
    lastDetail = (await response.text().catch(() => "")).slice(0, 180);
    if (response.status !== 429 && response.status < 500) break;
    await new Promise((resolve) => setTimeout(resolve, 450));
  }
  throw new Error(`Simulation unavailable (${lastStatus || "network"})${lastDetail ? `: ${lastDetail}` : ""}`);
}

/** Stateless pitch simulation: no Auth, Supabase or persistence dependency. */
export const runPitchSimulation = createServerFn({ method: "POST" })
  .validator((data) => Input.parse(data))
  .handler(async ({ data }) => ({
    id: crypto.randomUUID(),
    premise: data.premise,
    region: data.region ?? null,
    era: data.era ?? null,
    analysis: await callGemini(data),
  }));
