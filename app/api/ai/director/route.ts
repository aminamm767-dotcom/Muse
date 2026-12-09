import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { aiConfig, runDirector, fallbackBriefing, AI_PAUSED_MESSAGE } from "@/lib/ai";

export const dynamic = "force-dynamic";

function authorised(request: Request, body: Record<string, unknown>): boolean {
  const secret = process.env.DIRECTOR_SECRET || "";
  if (!secret) return false;
  const header = request.headers.get("x-director-secret") || "";
  const fromBody = typeof body.secret === "string" ? body.secret : "";
  return header === secret || fromBody === secret;
}

export async function POST(request: Request) {
  try {
    const body: Record<string, unknown> = await request.json().catch(() => ({}));
    if (!authorised(request, body)) {
      return NextResponse.json({ error: "Unauthorised. A valid Director secret is required." }, { status: 401 });
    }
    const store = readStore();
    const cfg = aiConfig();
    if (!cfg.enabled) {
      // Graceful fallback: rank by recency, briefing from top stories, no AI claim.
      const briefing = fallbackBriefing(store.articles);
      return NextResponse.json(
        {
          error: AI_PAUSED_MESSAGE,
          aiEnabled: false,
          reason: cfg.reason,
          fallback: {
            ranked: store.articles.slice(0, 10).map((a) => ({
              articleId: a.id,
              reason: "Most recent story (non-AI ranking).",
              summary: a.title,
              topic: a.category,
            })),
            topicsOfTheDay: [...new Set(store.articles.map((a) => a.category))].slice(0, 3),
            briefing,
          },
        },
        { status: 503 }
      );
    }
    const result = await runDirector(store.articles);
    if (!result) {
      return NextResponse.json({ error: "The AI Director failed. Please try again later.", aiEnabled: true }, { status: 502 });
    }
    // Apply ranking + summaries to the store.
    for (const [i, r] of result.ranked.entries()) {
      const art = store.articles.find((a) => a.id === r.articleId);
      if (art) {
        art.aiRank = 10 - i;
        art.summaryAI = r.summary;
        art.keyPoints = [];
        art.category = r.topic || art.category;
        art.aiVerified = true;
      }
    }
    store.briefings = [result.briefing, ...store.briefings.filter((b) => b.date !== result.briefing.date)];
    store.lastDirectorAt = new Date().toISOString();
    writeStore(store);
    console.log(`[director] ranked ${result.ranked.length} stories, AI calls this run: ${result.aiCalls}`);
    return NextResponse.json({
      aiEnabled: true,
      ranked: result.ranked,
      topicsOfTheDay: result.topicsOfTheDay,
      briefing: result.briefing,
      aiCalls: result.aiCalls,
    });
  } catch (err) {
    return NextResponse.json({ error: "Director run failed.", detail: String(err) }, { status: 500 });
  }
}
