import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { fallbackBriefing } from "@/lib/ai";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = readStore();
    const briefing = store.briefings[0] || (store.articles.length ? fallbackBriefing(store.articles) : null);
    if (!briefing) return NextResponse.json({ error: "No briefing yet — no news has been fetched." }, { status: 404 });
    return NextResponse.json({ briefing, aiGenerated: store.briefings.length > 0 && store.briefings[0].id === briefing.id && Boolean(store.lastDirectorAt) });
  } catch (err) {
    return NextResponse.json({ error: "Could not load the briefing.", detail: String(err) }, { status: 500 });
  }
}
