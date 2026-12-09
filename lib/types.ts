// Types — exact data model from the spec.
export interface Article {
  id: string;
  title: string;
  url: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string; // ISO date string
  author: string;
  category: string;
  imageUrl: string;
  summaryAI: string;
  keyPoints: string[];
  aiRank: number;
  aiVerified: boolean;
  createdAt: string; // ISO date string
}

export interface ResearchItem {
  id: string;
  topic: string;
  articleIds: string[];
  explanation: string;
  keyPoints: string[];
  terms: { term: string; meaning: string }[];
  sources: { title: string; url: string }[];
  createdAt: string;
}

export interface Briefing {
  id: string;
  date: string; // YYYY-MM-DD
  stories: { articleId: string; title: string; url: string; oneSentence: string }[];
  whyItMatters: string;
  createdAt: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  sourceTitle: string;
  sourceUrl: string;
  type: "student project" | "research" | "social-media content";
  audience: string;
  firstStep: string;
  createdAt: string;
}

export interface StoreShape {
  articles: Article[];
  briefings: Briefing[];
  research: ResearchItem[];
  ideas: Idea[];
  // AI summary cache: articleId -> { summary, keyPoints, cachedAt } (24h TTL)
  aiCache: Record<string, { summary: string; keyPoints: string[]; cachedAt: string }>;
  aiCallsTotal: number;
  lastFetchAt: string | null;
  lastDirectorAt: string | null;
}

export function emptyStore(): StoreShape {
  return {
    articles: [],
    briefings: [],
    research: [],
    ideas: [],
    aiCache: {},
    aiCallsTotal: 0,
    lastFetchAt: null,
    lastDirectorAt: null,
  };
}
