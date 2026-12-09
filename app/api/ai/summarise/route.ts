import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { aiConfig, callAI, cachedSummary, cacheSummary, AI_PAUSED_MESSAGE } from "@/lib/ai";

export const dynamic = "force-dynamic";

function fallback(articleTitle: string) {
  return {
    summary: `This story is titled "${articleTitle}". Read the original article for the full details — no AI summary is available yet.`,
    keyPoints: [] as string[],
    label: "Non-AI summary (from the article title) — AI not enabled",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const articleId = String(body.articleId || "");
    if (!articleId) return NextResponse.json({ error: "articleId is required." }, { status: 400 });
    const store = readStore();
    const article = store.articles.find((a) => a.id === articleId);
    if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

    const hit = cachedSummary(articleId);
    if (hit) return NextResponse.json({ aiEnabled: true, cached: true, articleId, summary: hit.summary, keyPoints: hit.keyPoints });

    const cfg = aiConfig();
    if (!cfg.enabled) {
      const fb = fallback(article.title);
      return NextResponse.json(
        { error: AI_PAUSED_MESSAGE, aiEnabled: false, reason: cfg.reason, articleId, fallback: fb },
        { status: 503 }
      );
    }
    const prompt = `Summarise this civil engineering news story in simple English, in at most 3 sentences. Then list 5 key points. Use ONLY the information given. If something cannot be verified, write "[uncertain]" next to it.\n\nTitle: ${article.title}\nSource: ${article.sourceName}\nPublished: ${article.publishedAt}\nURL: ${article.url}\n\nReturn ONLY valid JSON: {"summary":"...","keyPoints":["...","..."]}`;
    const raw = await callAI(prompt);
    if (!raw) {
      const fb = fallback(article.title);
      return NextResponse.json(
        { error: "The AI service failed. Please try again later.", aiEnabled: true, articleId, fallback: fb },
        { status: 502 }
      );
    }
    let parsed: { summary?: string; keyPoints?: string[] } = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { summary: raw.slice(0, 600), keyPoints: [] };
    }
    const summary = String(parsed.summary || "").slice(0, 2000);
    const keyPoints = Array.isArray(parsed.keyPoints) ? parsed.keyPoints.map(String).slice(0, 5) : [];
    cacheSummary(articleId, summary, keyPoints);
    return NextResponse.json({ aiEnabled: true, cached: false, articleId, summary, keyPoints });
  } catch (err) {
    return NextResponse.json({ error: "Could not summarise the article.", detail: String(err) }, { status: 500 });
  }
}
