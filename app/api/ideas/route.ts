import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { aiConfig, callAI, templateIdeas } from "@/lib/ai";
import type { Idea } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = readStore();
    const ideas = store.ideas.length ? store.ideas : templateIdeas(store.articles);
    return NextResponse.json({ count: ideas.length, ideas, aiEnabled: aiConfig().enabled });
  } catch (err) {
    return NextResponse.json({ error: "Could not load ideas.", detail: String(err) }, { status: 500 });
  }
}

export async function POST() {
  try {
    const store = readStore();
    const cfg = aiConfig();
    if (!cfg.enabled) {
      const ideas = templateIdeas(store.articles);
      store.ideas = ideas;
      writeStore(store);
      return NextResponse.json({
        aiEnabled: false,
        label: "Based on today's news — AI not enabled",
        ideas,
      });
    }
    const list = store.articles
      .slice(0, 10)
      .map((a) => `- ${a.title} (${a.sourceName}) — ${a.url}`)
      .join("\n");
    const prompt = `Based ONLY on these real news stories, suggest 5 new ideas for a civil engineering student. Use only the stories below; do not invent facts or links.\n\n${list}\n\nReturn ONLY valid JSON: {"ideas":[{"title":"...","description":"1 sentence","sourceTitle":"exact story title from the list","sourceUrl":"exact story URL from the list","type":"student project | research | social-media content","audience":"who it is for","firstStep":"the first step"}]}`;
    const raw = await callAI(prompt);
    if (!raw) {
      return NextResponse.json({ error: "The AI service failed. Please try again later.", aiEnabled: true }, { status: 502 });
    }
    let parsed: { ideas?: Idea[] } = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { ideas: [] };
    }
    const ideas: Idea[] = (parsed.ideas || []).slice(0, 5).map((i, n) => ({
      id: `idea-ai-${Date.now()}-${n}`,
      title: String(i.title || "Untitled idea"),
      description: String(i.description || ""),
      sourceTitle: String(i.sourceTitle || ""),
      sourceUrl: String(i.sourceUrl || ""),
      type: (["student project", "research", "social-media content"].includes(i.type) ? i.type : "student project") as Idea["type"],
      audience: String(i.audience || "civil engineering students"),
      firstStep: String(i.firstStep || ""),
      createdAt: new Date().toISOString(),
    }));
    if (!ideas.length) {
      return NextResponse.json({ error: "The AI returned no usable ideas.", aiEnabled: true }, { status: 502 });
    }
    store.ideas = ideas;
    writeStore(store);
    return NextResponse.json({ aiEnabled: true, ideas });
  } catch (err) {
    return NextResponse.json({ error: "Could not generate ideas.", detail: String(err) }, { status: 500 });
  }
}
