// Shared news filtering/sorting used by pages and /api/news.
import { topicFromSlug } from "./topics";
import type { Article } from "./types";

export interface NewsQuery {
  topic?: string;
  search?: string;
  date?: string; // today | 7d | 30d
  sort?: string; // newest | important
}

export function filterNews(articles: Article[], q: NewsQuery): Article[] {
  let out = [...articles];
  if (q.topic) {
    const topic = topicFromSlug(q.topic) || q.topic;
    out = out.filter((a) => a.category === topic);
  }
  if (q.search) {
    const s = q.search.toLowerCase();
    out = out.filter(
      (a) =>
        a.title.toLowerCase().includes(s) ||
        (a.summaryAI || "").toLowerCase().includes(s) ||
        a.category.toLowerCase().includes(s)
    );
  }
  if (q.date) {
    const now = Date.now();
    const days = q.date === "today" ? 1 : q.date === "7d" ? 7 : q.date === "30d" ? 30 : 0;
    if (days) out = out.filter((a) => now - new Date(a.publishedAt).getTime() < days * 24 * 60 * 60 * 1000);
  }
  if (q.sort === "important") {
    out.sort((a, b) => b.aiRank - a.aiRank || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } else {
    out.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }
  return out;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
