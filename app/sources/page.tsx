import { FEEDS } from "@/lib/feeds";

export const dynamic = "force-dynamic";

export default function SourcesPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f2040]">Sources</h1>
      <p className="mt-2 text-lg text-[#6b7280]">
        News is from the original publishers. All feeds were verified on 2026-12-09 (HTTP 200 + valid RSS 2.0).
        See SOURCES.md in the project repository for the same list.
      </p>
      <ul className="mt-6 space-y-3">
        {FEEDS.map((f) => (
          <li key={f.url} className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-100">
            <p className="text-lg font-bold text-[#0f2040]">{f.name}</p>
            <a href={f.url} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-[#2563eb]">
              {f.url}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
