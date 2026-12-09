import Link from "next/link";
import type { Article } from "@/lib/types";
import { formatDate } from "@/lib/news";
import { BookmarkButton } from "./BookmarkButton";
import { ArticleImage } from "./ArticleImage";

export function ArticleCard({ article, topStory = false }: { article: Article; topStory?: boolean }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-slate-100">
      <Link href={`/news/${article.id}`} aria-label={article.title}>
        <ArticleImage src={article.imageUrl} alt={article.title} topic={article.category} />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {topStory && (
            <span className="rounded-full bg-[#f97316] px-2 py-0.5 text-xs font-bold text-white">Top Story</span>
          )}
          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-[#1e40af]">
            {article.category}
          </span>
          <span className="text-xs text-[#6b7280]">{article.sourceName}</span>
        </div>
        <h3 className="text-lg font-bold leading-snug text-[#0f2040]">
          <Link href={`/news/${article.id}`} className="hover:text-[#2563eb]">
            {article.title}
          </Link>
        </h3>
        <p className="text-base text-[#6b7280]">
          {formatDate(article.publishedAt)}
          {article.author ? ` · ${article.author}` : ""}
        </p>
        {article.summaryAI && <p className="text-base text-[#0f2040]">{article.summaryAI}</p>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <Link href={`/news/${article.id}`} className="font-semibold text-[#2563eb] hover:text-[#1e40af]">
            Read more →
          </Link>
          <BookmarkButton articleId={article.id} title={article.title} />
        </div>
      </div>
    </article>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white shadow-md" aria-label="Loading story">
      <div className="h-44 bg-slate-200" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-1/3 rounded bg-slate-200" />
        <div className="h-5 w-full rounded bg-slate-200" />
        <div className="h-5 w-2/3 rounded bg-slate-200" />
      </div>
    </div>
  );
}
