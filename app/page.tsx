import Link from "next/link";
import { readStore } from "@/lib/store";
import { filterNews } from "@/lib/news";
import { TOPICS, slugifyTopic } from "@/lib/topics";
import { ArticleCard, SkeletonCard } from "@/components/ArticleCard";
import { SavedSection } from "@/components/SavedSection";
import { fallbackBriefing } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; search?: string; date?: string; sort?: string }>;
}) {
  const q = await searchParams;
  const store = readStore();
  const all = filterNews(store.articles, q);
  const topStory = [...store.articles].sort(
    (a, b) => b.aiRank - a.aiRank || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )[0];
  const briefing = store.briefings[0] || (store.articles.length ? fallbackBriefing(store.articles) : null);
  const trending = [...new Set(store.articles.map((a) => a.category))].slice(0, 8);
  const filtering = Boolean(q.topic || q.search || q.date);

  return (
    <div className="space-y-10">
      {topStory && !filtering && (
        <section aria-label="Top story today" className="overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-100">
          <div className="p-6">
            <span className="rounded-full bg-[#f97316] px-3 py-1 text-sm font-bold text-white">Top Story</span>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#0f2040]">
              <Link href={`/news/${topStory.id}`} className="hover:text-[#2563eb]">
                {topStory.title}
              </Link>
            </h1>
            <p className="mt-2 text-base text-[#6b7280]">
              {topStory.sourceName} · {new Date(topStory.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
            {topStory.summaryAI ? (
              <p className="mt-3 text-lg text-[#0f2040]">{topStory.summaryAI}</p>
            ) : (
              <p className="mt-3 text-lg text-[#6b7280]">AI summary not available yet — read the original story below.</p>
            )}
            <Link
              href={`/news/${topStory.id}`}
              className="mt-4 inline-block rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600"
            >
              Read the top story
            </Link>
          </div>
        </section>
      )}

      <section id="topics" aria-label="Trending topics">
        <h2 className="text-2xl font-bold text-[#0f2040]">Trending topics</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {trending.length ? (
            trending.map((t) => (
              <Link
                key={t}
                href={`/topic/${slugifyTopic(t)}`}
                className="rounded-full bg-blue-100 px-4 py-1.5 text-base font-semibold text-[#1e40af] hover:bg-blue-200"
              >
                {t}
              </Link>
            ))
          ) : (
            TOPICS.slice(0, 8).map((t) => (
              <Link
                key={t}
                href={`/topic/${slugifyTopic(t)}`}
                className="rounded-full bg-blue-100 px-4 py-1.5 text-base font-semibold text-[#1e40af] hover:bg-blue-200"
              >
                {t}
              </Link>
            ))
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-base">
          <span className="font-semibold text-[#0f2040]">Filter:</span>
          <Link href="/?date=today" className="font-semibold text-[#2563eb]">Today</Link>
          <Link href="/?date=7d" className="font-semibold text-[#2563eb]">Last 7 days</Link>
          <Link href="/?date=30d" className="font-semibold text-[#2563eb]">Last 30 days</Link>
          <Link href="/?sort=important" className="font-semibold text-[#2563eb]">Most important</Link>
          <Link href="/?sort=newest" className="font-semibold text-[#2563eb]">Newest</Link>
          <Link href="/" className="font-semibold text-[#2563eb]">Clear filters</Link>
        </div>
      </section>

      {briefing && !filtering && (
        <section aria-label="Daily briefing" className="rounded-xl bg-blue-50 p-6 ring-1 ring-blue-100">
          <h2 className="text-2xl font-bold text-[#0f2040]">Daily Briefing — {briefing.date}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-base text-[#0f2040]">
            {briefing.stories.map((s) => (
              <li key={s.articleId}>
                <Link href={`/news/${s.articleId}`} className="font-semibold text-[#2563eb]">{s.title}</Link>
                <span> — {s.oneSentence}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-base font-semibold text-[#0f2040]">Why it matters for a civil engineering student: {briefing.whyItMatters}</p>
          <Link href="/briefing" className="mt-3 inline-block rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600">
            Read the full briefing
          </Link>
        </section>
      )}

      <section aria-label="Latest news">
        <h2 className="text-2xl font-bold text-[#0f2040]">
          {filtering ? "Results" : "Latest news"} ({all.length})
        </h2>
        {all.length === 0 ? (
          <p className="mt-4 rounded-xl bg-white p-6 text-lg text-[#6b7280] shadow-md">
            No news yet, check again soon.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
            {all.map((a) => (
              <ArticleCard key={a.id} article={a} topStory={topStory?.id === a.id} />
            ))}
          </div>
        )}
      </section>

      <section aria-label="Saved stories">
        <h2 className="text-2xl font-bold text-[#0f2040]">Saved</h2>
        <div className="mt-4">
          <SavedSection />
        </div>
      </section>

      <section aria-label="All topics">
        <h2 className="text-2xl font-bold text-[#0f2040]">All topics</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <Link
              key={t}
              href={`/topic/${slugifyTopic(t)}`}
              className="rounded-full border border-slate-300 px-4 py-1.5 text-base font-semibold text-[#0f2040] hover:border-[#2563eb] hover:text-[#2563eb]"
            >
              {t}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
