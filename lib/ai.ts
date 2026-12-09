// AI Director — server-only. Native fetch to Anthropic, OpenAI, Gemini,
// Groq, or Pollinations. No SDK dependency.
// AI_MODEL is an opaque env pass-through: it is sent EXACTLY as set in
// process.env.AI_MODEL, except for Pollinations where the verified default
// model "openai" (an alias listed by GET https://text.pollinations.ai/models
// on 2026-12-09) is used when AI_MODEL is empty. No other model ID is
// hardcoded or invented anywhere.
// Pollinations (AI_PROVIDER=free or pollinations) needs NO key, but its
// free tier is shared per IP: 100 replies/day, resets 00:00 UTC (verified
// live 2026-12-09: the API returned HTTP 402 "Free limit reached" when the
// shared-IP limit was exhausted, and HTTP 200 at other times). It is an
// optional fallback, not a reliable sole provider — see README.md.
import { readStore, writeStore } from "./store";
import type { Article, Briefing, Idea } from "./types";

export const AI_PAUSED_MESSAGE =
  "AI Director is paused — add your API key in .env to enable AI summaries.";

export const AI_FREE_MESSAGE =
  "AI Director is running on the free Pollinations provider (no key needed) — free tier: 100 replies a day per IP, shared with everyone on this network, resets 00:00 UTC. If it is busy, summaries fall back to the non-AI version.";

export type AiProvider = "anthropic" | "openai" | "gemini" | "groq" | "pollinations";

export function aiConfig(): {
  provider: string;
  model: string;
  key: string;
  enabled: boolean;
  reason: string;
} {
  const rawProvider = (process.env.AI_PROVIDER || "").trim().toLowerCase();
  // "free" is an alias for Pollinations, the no-key provider.
  const provider = rawProvider === "free" ? "pollinations" : rawProvider;
  const model = (process.env.AI_MODEL || "").trim();
  const key =
    provider === "openai"
      ? (process.env.OPENAI_API_KEY || "").trim()
      : provider === "gemini"
        ? (process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || "").trim()
        : provider === "groq"
          ? (process.env.GROQ_API_KEY || "").trim()
          : provider === "pollinations"
            ? (process.env.POLLINATIONS_API_KEY || "").trim()
            : (process.env.ANTHROPIC_API_KEY || "").trim();
  if (!provider) return { provider, model, key, enabled: false, reason: "AI_PROVIDER is not set." };
  if (provider === "pollinations") {
    // No key needed; model defaults to the verified "openai" alias.
    return { provider, model: model || "openai", key, enabled: true, reason: "" };
  }
  if (!model) return { provider, model, key, enabled: false, reason: "AI_MODEL is not set." };
  if (!key) return { provider, model, key, enabled: false, reason: `No API key set for provider "${provider}".` };
  if (provider !== "anthropic" && provider !== "openai" && provider !== "gemini" && provider !== "groq")
    return { provider, model, key, enabled: false, reason: `Unknown AI_PROVIDER "${provider}" (use "free", "pollinations", "gemini", "groq", "anthropic" or "openai").` };
  return { provider, model, key, enabled: true, reason: "" };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function callOnce(provider: string, model: string, key: string, prompt: string): Promise<string> {
  if (provider === "pollinations") {
    // OpenAI-compatible POST. Verified live 2026-12-09 (HTTP 200).
    // Long prompts go in the JSON body, so there is no URL-length limit.
    // Optional POLLINATIONS_API_KEY is sent as ?token= when set, which
    // raises the limit above the anonymous 100 replies/day per IP.
    const url = key
      ? `https://text.pollinations.ai/openai?token=${encodeURIComponent(key)}`
      : "https://text.pollinations.ai/openai";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) {
      const body = (await res.text()).slice(0, 300);
      if (res.status === 402 || res.status === 429)
        throw new Error(
          `Pollinations free limit reached (HTTP ${res.status}): ${body} — the free tier allows 100 replies a day per IP and resets at 00:00 UTC. Use a Pollinations API key (POLLINATIONS_API_KEY) or switch to Gemini/Groq free tier instead.`
        );
      throw new Error(`Pollinations HTTP ${res.status}: ${body}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }
  if (provider === "gemini") {
    // Official Gemini generateContent REST endpoint, no SDK.
    // Model is passed through from AI_MODEL — e.g. "gemini-3.8-flash",
    // verified "Free of charge" on the free tier at
    // https://ai.google.dev/gemini-api/docs/pricing on 2026-12-09.
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 2000 },
        }),
        signal: AbortSignal.timeout(60000),
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    return parts.map((p: { text?: string }) => p.text || "").join("");
  }
  if (provider === "groq") {
    // OpenAI-compatible chat completions endpoint, no SDK.
    // Model is passed through from AI_MODEL — e.g. "openai/gpt-oss-120b",
    // listed on https://console.groq.com/docs/rate-limits on 2026-12-09.
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`Groq HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }
  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const text = (data.content || []).map((c: { text?: string }) => c.text || "").join("");
    return text;
  }
  // openai
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 2000,
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

/** One AI call with a single retry after 10s, then stop + log. Returns null on failure. */
export async function callAI(prompt: string): Promise<string | null> {
  const cfg = aiConfig();
  if (!cfg.enabled) return null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const store = readStore();
      store.aiCallsTotal += 1;
      writeStore(store);
      const out = await callOnce(cfg.provider, cfg.model, cfg.key, prompt);
      console.log(`[ai] call ok (provider=${cfg.provider}, attempt=${attempt + 1})`);
      return out;
    } catch (err) {
      console.error(`[ai] call failed (attempt ${attempt + 1}):`, err instanceof Error ? err.message : err);
      if (attempt === 0) await sleep(10000);
    }
  }
  console.error("[ai] giving up after 1 retry");
  return null;
}

export function cachedSummary(articleId: string): { summary: string; keyPoints: string[] } | null {
  const store = readStore();
  const hit = store.aiCache[articleId];
  if (!hit) return null;
  if (Date.now() - new Date(hit.cachedAt).getTime() > 24 * 60 * 60 * 1000) return null;
  return { summary: hit.summary, keyPoints: hit.keyPoints };
}

export function cacheSummary(articleId: string, summary: string, keyPoints: string[]): void {
  const store = readStore();
  store.aiCache[articleId] = { summary, keyPoints, cachedAt: new Date().toISOString() };
  const art = store.articles.find((a) => a.id === articleId);
  if (art) {
    art.summaryAI = summary;
    art.keyPoints = keyPoints;
  }
  writeStore(store);
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

export interface DirectorResult {
  ranked: { articleId: string; reason: string; summary: string; topic: string }[];
  topicsOfTheDay: string[];
  briefing: Briefing;
  aiCalls: number;
}

/** Rank the 10 most important last-24h stories, summarise each, build the daily briefing. */
export async function runDirector(articles: Article[]): Promise<DirectorResult | null> {
  const cfg = aiConfig();
  if (!cfg.enabled) return null;
  const recent = articles
    .filter((a) => Date.now() - new Date(a.publishedAt).getTime() < 24 * 60 * 60 * 1000)
    .slice(0, 20); // cost guard: max 20 articles/run
  const pool = recent.length ? recent : articles.slice(0, 20);
  const list = pool
    .map((a, i) => `${i + 1}. [${a.id}] ${a.title} — ${a.sourceName} (${a.publishedAt.slice(0, 10)})`)
    .join("\n");
  const prompt = `You are the AI Director of Civil News Hub, a news hub for a civil engineering student. Use ONLY the stories below. Do not invent facts, dates or sources. If a fact cannot be verified from the story, write "[uncertain]" next to it.\n\nStories:\n${list}\n\nReturn ONLY valid JSON with this shape:\n{"ranked":[{"articleId":"<id from the list>","reason":"why this matters, 1 sentence","summary":"simple English summary, max 3 sentences","topic":"one topic from: Structures, Bridges, Buildings, Roads and Highways, Railways, Tunnels, Dams, Foundations and Geotechnics, Materials and Testing, Construction Technology, BIM, Infrastructure, Water and Drainage, Earthquake Engineering, Sustainability, Innovation, Morocco Projects, Africa Projects, Worldwide Projects, Education and Careers"}],"topicsOfTheDay":["topic 1","topic 2","topic 3"],"briefingStories":[{"articleId":"<id>","oneSentence":"1 sentence, simple English"}],"whyItMatters":"1-2 sentences: Why it matters for a civil engineering student"}\n\nRank the 10 most important stories. The briefing has exactly 5 stories.`;
  const raw = await callAI(prompt);
  if (!raw) return null;
  const parsed = safeJson(raw) as DirectorResult["ranked"] extends never ? never : {
    ranked?: { articleId: string; reason: string; summary: string; topic: string }[];
    topicsOfTheDay?: string[];
    briefingStories?: { articleId: string; oneSentence: string }[];
    whyItMatters?: string;
  } | null;
  if (!parsed || !Array.isArray(parsed.ranked)) return null;
  const today = new Date().toISOString().slice(0, 10);
  const byId = new Map(pool.map((a) => [a.id, a]));
  const briefingSource: { articleId: string; oneSentence: string }[] = parsed.briefingStories
    ? parsed.briefingStories
    : parsed.ranked.slice(0, 5).map((r) => ({ articleId: r.articleId, oneSentence: r.summary }));
  const briefingStories = briefingSource.slice(0, 5).map((s) => {
    const a = byId.get(s.articleId);
    return {
      articleId: s.articleId,
      title: a ? a.title : s.articleId,
      url: a ? a.url : "",
      oneSentence: s.oneSentence || "",
    };
  });
  const briefing: Briefing = {
    id: `briefing-${today}`,
    date: today,
    stories: briefingStories,
    whyItMatters: parsed.whyItMatters || "These stories show how civil engineering is changing in real projects.",
    createdAt: new Date().toISOString(),
  };
  return {
    ranked: parsed.ranked.slice(0, 10),
    topicsOfTheDay: (parsed.topicsOfTheDay || []).slice(0, 3),
    briefing,
    aiCalls: 1,
  };
}

/** Template ideas derived from real stories — used when AI is not enabled. */
export function templateIdeas(articles: Article[]): Idea[] {
  const types: Idea["type"][] = ["student project", "research", "social-media content"];
  return articles.slice(0, 5).map((a, i) => ({
    id: `idea-template-${a.id}`,
    title: `What can we learn from: ${a.title.slice(0, 80)}`,
    description: `A short study based on today's real story "${a.title}" — read it, pick one engineering idea from it, and explain it in simple words.`,
    sourceTitle: a.title,
    sourceUrl: a.url,
    type: types[i % 3],
    audience: "civil engineering students",
    firstStep: `Read the original story at ${a.sourceName}, then write down the one idea that surprised you most.`,
    createdAt: new Date().toISOString(),
  }));
}

/** Fallback briefing built from top stories without claiming AI. */
export function fallbackBriefing(articles: Article[]): Briefing {
  const today = new Date().toISOString().slice(0, 10);
  const top = articles.slice(0, 5);
  return {
    id: `briefing-${today}`,
    date: today,
    stories: top.map((a) => ({
      articleId: a.id,
      title: a.title,
      url: a.url,
      oneSentence: a.title,
    })),
    whyItMatters:
      "These are today's top stories from real construction publishers. Read them to see how civil engineering works in real projects.",
    createdAt: new Date().toISOString(),
  };
}
