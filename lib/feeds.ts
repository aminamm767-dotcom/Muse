// RSS fetcher — native fetch + hand-written XML string parsing (regex helpers).
// No rss-parser or any other dependency. Never invents news, dates or sources.
import { categorise } from "./topics";
import type { Article } from "./types";

export const FEEDS = [
  { name: "ENR (Engineering News-Record)", url: "https://www.enr.com/rss/articles" },
  { name: "Construction Dive", url: "https://www.constructiondive.com/feeds/news/" },
  { name: "New Civil Engineer", url: "https://www.newcivilengineer.com/feed/" },
  { name: "Construction News (UK)", url: "https://www.constructionnews.co.uk/feed/" },
  { name: "The Construction Index", url: "https://www.theconstructionindex.co.uk/news/rss" },
  { name: "Global Construction Review", url: "https://www.globalconstructionreview.com/feed/" },
  { name: "Construction Enquirer", url: "https://www.constructionenquirer.com/feed/" },
] as const;

const UA =
  "CivilNewsHub/1.0 (+https://example.invalid/civil-news-hub) RSS reader for a student news hub";

function decodeEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

function stripHtml(s: string): string {
  return decodeEntities(s.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function getTag(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i");
  const m = xml.match(re);
  return m ? decodeEntities(m[1]).trim() : "";
}

function getAttr(xml: string, tag: string, attr: string): string {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`, "i");
  const m = xml.match(re);
  return m ? m[1].trim() : "";
}

function extractImage(itemXml: string, descriptionHtml: string): string {
  const media = getAttr(itemXml, "media:content", "url") || getAttr(itemXml, "media:thumbnail", "url");
  if (media) return media;
  const enc = itemXml.match(/<enclosure[^>]*type=["']image\/[^"']*["'][^>]*url=["']([^"']+)["']/i)
    || itemXml.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image\//i);
  if (enc) return enc[1];
  const og = descriptionHtml.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
  if (og) return og[1];
  const img = descriptionHtml.match(/<img[^>]*src=["']([^"']+)["']/i);
  return img ? img[1] : "";
}

function normaliseTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function idFromUrl(url: string): string {
  let h = 0;
  for (let i = 0; i < url.length; i++) h = (Math.imul(h, 31) + url.charCodeAt(i)) | 0;
  return `a${Math.abs(h).toString(36)}${url.length.toString(36)}`;
}

export interface FetchResult {
  feedName: string;
  feedUrl: string;
  ok: boolean;
  count: number;
  error?: string;
  articles: Article[];
}

export async function fetchFeed(feed: { name: string; url: string }): Promise<FetchResult> {
  const now = new Date().toISOString();
  try {
    const res = await fetch(feed.url, {
      headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const msg = `HTTP ${res.status}`;
      console.error(`[feeds] ${feed.name}: ${msg}`);
      return { feedName: feed.name, feedUrl: feed.url, ok: false, count: 0, error: msg, articles: [] };
    }
    const xml = await res.text();
    const itemBlocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
    const articles: Article[] = [];
    const seenTitles = new Set<string>();
    for (const block of itemBlocks) {
      const title = getTag(block, "title");
      const link = getTag(block, "link");
      if (!title || !link) continue;
      const norm = normaliseTitle(title);
      if (seenTitles.has(norm)) continue;
      seenTitles.add(norm);
      const rawDesc = getTag(block, "description");
      const pubRaw = getTag(block, "pubDate") || getTag(block, "dc:date");
      const parsed = pubRaw ? new Date(pubRaw) : null;
      const publishedAt = parsed && !isNaN(parsed.getTime()) ? parsed.toISOString() : now;
      articles.push({
        id: idFromUrl(link),
        title,
        url: link,
        sourceName: feed.name,
        sourceUrl: feed.url,
        publishedAt,
        author: getTag(block, "dc:creator") || getTag(block, "author"),
        category: categorise(title),
        imageUrl: extractImage(block, rawDesc),
        summaryAI: "",
        keyPoints: [],
        aiRank: 0,
        aiVerified: false,
        createdAt: now,
      });
    }
    return { feedName: feed.name, feedUrl: feed.url, ok: true, count: articles.length, articles };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[feeds] ${feed.name}: ${msg}`);
    return { feedName: feed.name, feedUrl: feed.url, ok: false, count: 0, error: msg, articles: [] };
  }
}

export async function fetchAllFeeds(): Promise<{ results: FetchResult[]; articles: Article[] }> {
  const results = await Promise.all(FEEDS.map((f) => fetchFeed(f)));
  // Dedupe by URL across feeds, then by normalised similar title.
  const byUrl = new Map<string, Article>();
  const seenTitles = new Set<string>();
  for (const r of results) {
    for (const a of r.articles) {
      if (byUrl.has(a.url)) continue;
      const norm = normaliseTitle(a.title);
      if (seenTitles.has(norm)) continue;
      seenTitles.add(norm);
      byUrl.set(a.url, a);
    }
  }
  const articles = [...byUrl.values()].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return { results, articles };
}

// Plain-text fallback summary from the real article description (first sentences).
// Clearly labelled non-AI wherever it is shown.
export function fallbackSummary(article: Article, descriptionText = ""): string {
  const text = descriptionText || article.title;
  const sentences = stripHtml(text).split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 3).join(" ");
}
