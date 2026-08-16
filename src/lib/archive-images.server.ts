/**
 * Archival image retrieval — Wikimedia Commons only. No image generation, ever.
 * Returns authentic paintings, archival photographs, historical maps, manuscripts,
 * sculptures, artifacts and architecture with full credit metadata.
 */

import type { ArchiveImage } from "./image-curator";

export type { ArchiveImage };

const API = "https://commons.wikimedia.org/w/api.php";
const COMMONS_HEADERS = {
  "User-Agent": "HistoryVerse/1.0 (https://historyversa-insight.vercel.app; educational archival research)",
  "Api-User-Agent": "HistoryVerse/1.0 (https://historyversa-insight.vercel.app; educational archival research)",
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Wikimedia asks API consumers to identify themselves and respect rate limits. */
async function commonsFetch(params: URLSearchParams): Promise<Response | null> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`${API}?${params.toString()}`, { headers: COMMONS_HEADERS });
      if (response.status !== 429) return response;
      await wait(750 * (attempt + 1));
    } catch (error) {
      if (attempt === 2) {
        console.warn("[HistoryVerse Commons] request error", String(error));
        return null;
      }
      await wait(500 * (attempt + 1));
    }
  }
  return null;
}

/** Files whose titles signal charts, logos, icons, flags and other non-archival material. */
const TITLE_REJECT =
  /(logo|icon|flag of|coat of arms|blank map|locator|template|svg|chart|graph|diagram of|screenshot|barnstar|wikimedia|wikipedia|commons-|user:|banner|stub|symbol|emblem|qr code|spectrum|nuvola|crystal|button)/i;

/** Modern-looking material that breaks the archival register. */
const DESC_REJECT = /(stock photo|reenactment|cosplay|video game|movie still|3d render|selfie|tourists?\b)/i;

const IMAGE_MIME = /^image\/(jpeg|png|tiff|webp)$/;

function stripHtml(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t ? t.slice(0, 400) : undefined;
}

/**
 * Collapse crop/retouch/resize variants of the same artwork to one identity so
 * "different URL, same picture" cannot slip through de-duplication.
 */
export function imageKey(title: string): string {
  return title
    .replace(/^File:/i, "")
    .replace(/\.(jpe?g|png|tiff?|webp)$/i, "")
    .toLowerCase()
    .replace(/\b(cropped?|crop|retouched?|edit|edited|restored?|restoration|detail|full|large|small|thumb|scan|version|copy|colou?ri[sz]ed)\b/g, " ")
    .replace(/\b\d{2,5}\s?[x×]\s?\d{2,5}\b/g, " ")
    .replace(/\b(p|page|pl|plate|fig|no)\.?\s?\d+\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type CommonsPage = {
  title?: string;
  imageinfo?: Array<{
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    width?: number;
    height?: number;
    mime?: string;
    extmetadata?: Record<string, { value?: unknown }>;
  }>;
};

/** One Commons search. Never throws: an unavailable archive degrades to zero results. */
export async function searchCommons(query: string, limit = 14): Promise<ArchiveImage[]> {
  /* Search the File namespace first, then request imageinfo for exactly those
   * files. This two-stage Commons API flow is more reliable than generator=search
   * for historical collection queries. */
  const searchParams = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    list: "search",
    srsearch: query,
    srnamespace: "6",
    srlimit: String(Math.min(limit, 30)),
  });

  let titles: string[] = [];
  try {
    const discovery = await commonsFetch(searchParams);
    if (!discovery || !discovery.ok) { console.warn("[HistoryVerse Commons] discovery status", query, discovery?.status ?? "network"); return []; }
    const payload = (await discovery.json()) as { query?: { search?: Array<{ title?: string }> } };
    titles = (payload.query?.search ?? [])
      .map((result) => result.title ?? "")
      .filter((title) => title.startsWith("File:"))
      .slice(0, Math.min(limit, 30));
  } catch (error) {
    console.warn("[HistoryVerse Commons] discovery error", query, String(error));
    return [];
  }

  console.info("[HistoryVerse Commons] titles", query, titles.length);
  if (!titles.length) return [];

  const infoParams = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    titles: titles.join("|"),
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1400",
  });

  let json: { query?: { pages?: Record<string, CommonsPage> } };
  try {
    const res = await commonsFetch(infoParams);
    if (!res || !res.ok) { console.warn("[HistoryVerse Commons] imageinfo status", query, res?.status ?? "network"); return []; }
    json = (await res.json()) as typeof json;
  } catch (error) {
    console.warn("[HistoryVerse Commons] imageinfo error", query, String(error));
    return [];
  }

  const pages = Object.values(json.query?.pages ?? {});
  const out: ArchiveImage[] = [];

  for (const page of pages) {
    const info = page.imageinfo?.[0];
    const title = page.title ?? "";
    if (!info?.url || !title || TITLE_REJECT.test(title)) continue;

    const mime = info.mime ?? "";
    if (!IMAGE_MIME.test(mime)) continue;

    const width = info.width ?? 0;
    const height = info.height ?? 0;
    if (width < 700 || height < 480) continue;

    const ratio = width / height;
    if (ratio > 3.4 || ratio < 0.42) continue;

    const meta = info.extmetadata ?? {};
    const description = stripHtml(meta.ImageDescription?.value) ?? stripHtml(meta.ObjectName?.value);
    if (description && DESC_REJECT.test(description)) continue;

    out.push({
      key: imageKey(title),
      title: title.replace(/^File:/i, "").replace(/\.[a-z]+$/i, "").replace(/_/g, " "),
      description,
      credit: stripHtml(meta.Artist?.value) ?? stripHtml(meta.Credit?.value),
      licence: stripHtml(meta.LicenseShortName?.value),
      url: info.thumburl ?? info.url,
      thumb: info.thumburl ?? info.url,
      width,
      height,
      mime,
      sourcePage: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
    });
  }

  return out;
}
