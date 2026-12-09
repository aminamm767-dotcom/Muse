import Link from "next/link";
import { readStore } from "@/lib/store";
import { fallbackBriefing } from "@/lib/ai";
import { BriefingClient } from "@/components/BriefingClient";

export const dynamic = "force-dynamic";

export default async function BriefingPage() {
  const store = readStore();
  const briefing = store.briefings[0] || (store.articles.length ? fallbackBriefing(store.articles) : null);
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f2040]">Daily Briefing</h1>
      {!briefing ? (
        <p className="mt-6 rounded-xl bg-white p-6 text-lg text-[#6b7280] shadow-md">No news yet, check again soon.</p>
      ) : (
        <div className="mt-6 space-y-6">
          <p className="text-lg text-[#6b7280]">Briefing for {briefing.date} — 5 stories in simple English.</p>
          <ol className="space-y-4">
            {briefing.stories.map((s, i) => (
              <li key={s.articleId} className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-100">
                <p className="text-base font-bold text-[#2563eb]">Story {i + 1}</p>
                <h2 className="mt-1 text-xl font-bold text-[#0f2040]">
                  <Link href={`/news/${s.articleId}`} className="hover:text-[#2563eb]">{s.title}</Link>
                </h2>
                <p className="mt-2 text-base text-[#0f2040]">{s.oneSentence}</p>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-[#2563eb]">
                  Read the original →
                </a>
              </li>
            ))}
          </ol>
          <p className="rounded-xl bg-blue-50 p-5 text-lg font-semibold text-[#0f2040]">
            Why it matters for a civil engineering student: {briefing.whyItMatters}
          </p>
          <BriefingClient briefing={briefing} />
        </div>
      )}
    </div>
  );
}
