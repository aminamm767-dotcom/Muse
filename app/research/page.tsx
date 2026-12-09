import Link from "next/link";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const store = readStore();
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f2040]">Research Library</h1>
      <p className="mt-2 text-lg text-[#6b7280]">
        Simple explanations of real stories. Open any story and tap “AI Research” to add a new explanation here.
      </p>
      {store.research.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-6 text-lg text-[#6b7280] shadow-md">
          No research saved yet. Open a story and tap “AI Research” to create the first one.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {store.research.map((r) => (
            <article key={r.id} className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-100">
              <h2 className="text-xl font-bold text-[#0f2040]">{r.topic}</h2>
              <p className="mt-2 text-base text-[#0f2040]">{r.explanation}</p>
              {r.keyPoints.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-base text-[#0f2040]">
                  {r.keyPoints.map((k, i) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              )}
              {r.terms.length > 0 && (
                <div className="mt-3">
                  <h3 className="font-bold text-[#0f2040]">Terms, simply</h3>
                  <ul className="mt-1 space-y-1 text-base text-[#0f2040]">
                    {r.terms.map((t, i) => (
                      <li key={i}><strong>{t.term}:</strong> {t.meaning}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-3 text-base text-[#6b7280]">
                Sources:{" "}
                {r.sources.map((s, i) => (
                  <span key={i}>
                    {i > 0 && " · "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2563eb]">{s.title}</a>
                  </span>
                ))}
              </p>
              <p className="mt-2 text-sm text-[#6b7280]">{new Date(r.createdAt).toLocaleDateString("en-GB")}</p>
            </article>
          ))}
        </div>
      )}
      <p className="mt-6">
        <Link href="/" className="font-semibold text-[#2563eb]">← Back to the latest news</Link>
      </p>
    </div>
  );
}
