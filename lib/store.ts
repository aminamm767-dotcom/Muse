// JSON file store in data/store.json — read/write via fs, no DB driver.
// Never crashes if the store is missing or empty.
import fs from "fs";
import path from "path";
import { emptyStore, type StoreShape } from "./types";

const STORE_PATH = path.join(process.cwd(), "data", "store.json");

export function readStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_PATH)) return emptyStore();
    const raw = fs.readFileSync(STORE_PATH, "utf-8").trim();
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    const base = emptyStore();
    return {
      articles: Array.isArray(parsed.articles) ? parsed.articles : base.articles,
      briefings: Array.isArray(parsed.briefings) ? parsed.briefings : base.briefings,
      research: Array.isArray(parsed.research) ? parsed.research : base.research,
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : base.ideas,
      aiCache: parsed.aiCache && typeof parsed.aiCache === "object" ? parsed.aiCache : base.aiCache,
      aiCallsTotal: typeof parsed.aiCallsTotal === "number" ? parsed.aiCallsTotal : 0,
      lastFetchAt: typeof parsed.lastFetchAt === "string" ? parsed.lastFetchAt : null,
      lastDirectorAt: typeof parsed.lastDirectorAt === "string" ? parsed.lastDirectorAt : null,
    };
  } catch {
    return emptyStore();
  }
}

export function writeStore(store: StoreShape): void {
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("[store] failed to write store.json:", err);
  }
}

export function upsertArticles(store: StoreShape, incoming: StoreShape["articles"]): number {
  const byUrl = new Map(store.articles.map((a) => [a.url, a]));
  let added = 0;
  for (const art of incoming) {
    if (!byUrl.has(art.url)) {
      byUrl.set(art.url, art);
      added++;
    }
  }
  store.articles = [...byUrl.values()].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return added;
}
