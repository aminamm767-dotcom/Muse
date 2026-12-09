import { notFound } from "next/navigation";
import Link from "next/link";
import { readStore } from "@/lib/store";
import { formatDate } from "@/lib/news";
import { ArticleImage } from "@/components/ArticleImage";
import { BookmarkButton } from "@/components/BookmarkButton";
import { NewsActions } from "@/components/NewsActions";

export const dynamic = "force-dynamic";

export default async function NewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = readStore();
  const article = store.articles.find((a) => a.id === id);
  if (!article) notFound();
  return (
    <article className="space-y-6">
      <div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-[#1e40af]">{article.category}</span>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[#0f2040]">{article.title}</h1>
        <p className="mt-2 text-base text-[#6b7280]">
          {article.sourceName} · {formatDate(article.publishedAt)}
          {article.author ? ` · By ${article.author}` : ""}
        </p>
      </div>
      <ArticleImage src={article.imageUrl} alt={article.title} topic={article.category} />
      <section aria-label="AI summary" className="rounded-xl bg-blue-50 p-6 ring-1 ring-blue-100">
        <h2 className="text-xl font-bold text-[#0f2040]">AI summary</h2>
        {article.summaryAI ? (
          <p className="mt-2 text-lg text-[#0f2040]">{article.summaryAI}</p>
        ) : (
          <p className="mt-2 text-lg text-[#6b7280]">AI summary not available yet</p>
        )}
        {article.keyPoints.length > 0 && (
          <>
            <h3 className="mt-4 text-lg font-bold text-[#0f2040]">Key points</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-base text-[#0f2040]">
              {article.keyPoints.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
          </>
        )}
        {article.aiVerified && <p className="mt-3 text-sm font-semibold text-[#2563eb]">✓ Checked by the AI Director</p>}
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#2563eb] px-5 py-2 font-bold text-white hover:bg-[#1d4ed8]">
          Read the original story →
        </a>
        <BookmarkButton articleId={article.id} title={article.title} />
      </div>
      <NewsActions article={article} />
      <p className="text-base text-[#6b7280]">
        Source: <a href={article.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2563eb]">{article.sourceName}</a> — news is from the original publisher.
      </p>
    </article>
  );
}
