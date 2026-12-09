import { notFound } from "next/navigation";
import { readStore } from "@/lib/store";
import { filterNews } from "@/lib/news";
import { topicFromSlug, slugifyTopic } from "@/lib/topics";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = topicFromSlug(slug);
  if (!topic) notFound();
  const store = readStore();
  const articles = filterNews(store.articles, { topic: slugifyTopic(topic) });
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f2040]">{topic}</h1>
      <p className="mt-2 text-lg text-[#6b7280]">{articles.length} {articles.length === 1 ? "story" : "stories"}</p>
      {articles.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-6 text-lg text-[#6b7280] shadow-md">No news yet, check again soon.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}
