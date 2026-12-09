import { NextResponse } from "next/server";
import { readStore, writeStore, upsertArticles } from "@/lib/store";
import { fetchAllFeeds } from "@/lib/feeds";
import { aiConfig, runDirector } from "@/lib/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/fetch — fetch all verified RSS feeds into data/store.json.
 * Optionally runs the AI Director afterwards, but only if AI is enabled
 * (AI_PROVIDER set — "free" needs no key; gemini/groq/anthropic/openai
 * need AI_MODEL + their own key in .env). Without that it only fetches news.
 * No API key is ever returned in a response.
 */
export async function GET(request: Request) {
  try {
    const store = readStore();
    const { results, articles } = await fetchAllFeeds();
    const added = upsertArticles(store, articles);
    store.lastFetchAt = new Date().toISOString();

    let director: { ran: boolean; aiCalls?: number; reason?: string } = { ran: false };
    const cfg = aiConfig();
    if (cfg.enabled) {
      const result = await runDirector(store.articles);
      if (result) {
        for (const [i, r] of result.ranked.entries()) {
          const art = store.articles.find((a) => a.id === r.articleId);
          if (art) {
            art.aiRank = 10 - i;
            art.summaryAI = r.summary;
            art.category = r.topic || art.category;
            art.aiVerified = true;
          }
        }
        store.briefings = [result.briefing, ...store.briefings.filter((b) => b.date !== result.briefing.date)];
        store.lastDirectorAt = new Date().toISOString();
        director = { ran: true, aiCalls: result.aiCalls };
      } else {
        director = { ran: false, reason: "AI Director call failed (see server logs)." };
      }
    } else {
      director = { ran: false, reason: `AI Director paused: ${cfg.reason}` };
    }
    writeStore(store);
    const perFeed = results.map((r) => ({ feed: r.feedName, ok: r.ok, count: r.count, error: r.error || null }));
    console.log(`[cron] fetched ${articles.length} articles (${added} new), director: ${JSON.stringify(director)}`);
    return NextResponse.json({
      ok: true,
      fetched: articles.length,
      added,
      totalStored: store.articles.length,
      lastFetchAt: store.lastFetchAt,
      feeds: perFeed,
      director,
      aiCallsTotal: store.aiCallsTotal,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: "Feed fetch failed.", detail: String(err) }, { status: 500 });
  }
}
