const SUPABASE_URL = 'https://qfmmbzzvucvewpcmgesv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_JxN68LMClMPLJcU9yaZyIw_upKKPJJ2';
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-3-flash-preview';
const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models';

const TABLES = [
  'chat_threads',
  'chat_messages',
  'scenarios',
  'projects',
  'notes',
  'bookmarks',
  'entities',
  'entity_edges',
  'shared_reports',
  'usage_events',
  'sources',
  'note_versions',
  'note_citations',
  'entity_places',
  'project_entities',
  'shown_images',
  'image_search_cache',
  'hv_figures',
  'hv_civilizations',
  'hv_events',
  'hv_places',
  'hv_relations',
  'hv_citations',
];

function normalizeGeminiKey(raw) {
  let value = String(raw ?? '').trim();
  value = value.replace(/^GEMINI_API_KEY\s*=\s*/i, '');
  return value.replace(/^["']|["']$/g, '').trim();
}

async function checkTable(table) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&limit=0`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Accept: 'application/json',
    },
  });
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 240);
    throw new Error(`Supabase ${table} failed: HTTP ${response.status}${detail ? ` — ${detail}` : ''}`);
  }
  console.log(`[pitch-preflight] Supabase ${table}: OK ${response.status}`);
}

async function checkGemini() {
  const candidates = [
    normalizeGeminiKey(process.env.GEMINI_API_KEY),
    normalizeGeminiKey(process.env.history),
  ].filter(Boolean);
  const key = candidates.find((value) => value.startsWith('AIza')) ?? candidates[0];
  if (!key) throw new Error('Gemini key missing in Vercel build environment');
  if (!key.startsWith('AIza')) throw new Error('Gemini key has the wrong type');

  const response = await fetch(`${GEMINI_API}/${MODEL}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'Reply with exactly: HISTORYVERSE_AI_OK' }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 20 },
    }),
  });
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 240);
    throw new Error(`Gemini failed: HTTP ${response.status}${detail ? ` — ${detail}` : ''}`);
  }
  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part?.text ?? '').join('').trim() ?? '';
  if (!text.includes('HISTORYVERSE_AI_OK')) throw new Error('Gemini returned an unexpected or empty response');
  console.log(`[pitch-preflight] Gemini ${MODEL}: OK`);
}

async function main() {
  console.log('[pitch-preflight] Verifying HistoryVerse Production before build…');
  await Promise.all(TABLES.map(checkTable));
  await checkGemini();
  console.log('[pitch-preflight] SYSTEM READY');
}

main().catch((error) => {
  console.error(`[pitch-preflight] FAILED: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
