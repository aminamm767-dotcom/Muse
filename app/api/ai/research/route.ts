import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { aiConfig, callAI, AI_PAUSED_MESSAGE } from "@/lib/ai";
import type { ResearchItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const articleId = String(body.articleId || "");
    if (!articleId) return NextResponse.json({ error: "articleId is required." }, { status: 400 });
    const store = readStore();
    const article = store.articles.find((a) => a.id === articleId);
    if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

    const existing = store.research.find((r) => r.articleIds.includes(articleId));
    if (existing) return NextResponse.json({ aiEnabled: true, cached: true, research: existing });

    const cfg = aiConfig();
    if (!cfg.enabled) {
      // Graceful fallback: a non-AI explanation built only from the real story.
      const item: ResearchItem = {
        id: `research-fallback-${articleId}`,
        topic: article.title,
        articleIds: [articleId],
        explanation:
          `Non-AI explanation (AI not enabled): this story, "${article.title}", was published by ${article.sourceName} on ${article.publishedAt.slice(0, 10)}. Read the original article for the full details — no AI summary is available yet.`,
        keyPoints: [`Published by ${article.sourceName}`, `Topic: ${article.category}`],
        terms: [{ term: article.category, meaning: "The topic of this story in Civil News Hub." }],
        sources: [{ title: article.title, url: article.url }],
        createdAt: new Date().toISOString(),
      };
      return NextResponse.json(
        { error: AI_PAUSED_MESSAGE, aiEnabled: false, reason: cfg.reason, fallback: item },
        { status: 503 }
      );
    }

    const prompt = `Explain this civil engineering news story in simple English for a student. Use ONLY the information given. If something cannot be verified, write "[uncertain]" next to it.\n\nTitle: ${article.title}\nSource: ${article.sourceName}\nPublished: ${article.publishedAt}\nURL: ${article.url}\n\nReturn ONLY valid JSON: {"explanation":"simple explanation, 3-5 sentences","keyPoints":["5 key points"],"terms":[{"term":"...","meaning":"simple meaning"}],"whyItMatters":"why it matters in real construction, 1-2 sentences"}`;
    const raw = await callAI(prompt);
    if (!raw) {
      return NextResponse.json({ error: "The AI service failed. Please try again later.", aiEnabled: true }, { status: 502 });
    }
    let parsed: { explanation?: string; keyPoints?: string[]; terms?: { term: string; meaning: string }[]; whyItMatters?: string } = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { explanation: raw.slice(0, 1500), keyPoints: [], terms: [] };
    }
    const item: ResearchItem = {
      id: `research-${articleId}-${Date.now()}`,
      topic: article.title,
      articleIds: [articleId],
      explanation: `${parsed.explanation || ""}${parsed.whyItMatters ? `\n\nWhy it matters in real construction: ${parsed.whyItMatters}` : ""}`,
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints.map(String).slice(0, 5) : [],
      terms: Array.isArray(parsed.terms)
        ? parsed.terms.map((t) => ({ term: String(t.term || ""), meaning: String(t.meaning || "") })).slice(0, 5)
        : [],
      sources: [{ title: article.title, url: article.url }],
      createdAt: new Date().toISOString(),
    };
    store.research.unshift(item);
    writeStore(store);
    return NextResponse.json({ aiEnabled: true, research: item });
  } catch (err) {
    return NextResponse.json({ error: "Could not research the article.", detail: String(err) }, { status: 500 });
  }
}
