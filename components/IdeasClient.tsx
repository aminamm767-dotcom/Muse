"use client";
import { useState } from "react";
import type { Idea } from "@/lib/types";

const TYPE_LABEL: Record<Idea["type"], string> = {
  "student project": "Student project",
  research: "Research",
  "social-media content": "Social-media content",
};

export function IdeasClient({ initialIdeas, aiEnabled }: { initialIdeas: Idea[]; aiEnabled: boolean }) {
  const [ideas, setIdeas] = useState<Idea[]>(initialIdeas);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function generateMore() {
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (Array.isArray(data.ideas)) {
        setIdeas(data.ideas);
        setNote(data.aiEnabled === false ? "Based on today's news — AI not enabled." : "5 new ideas generated.");
      } else {
        setNote(data.error || "Could not generate ideas right now.");
      }
    } catch {
      setNote("Could not generate ideas right now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={generateMore}
        disabled={busy}
        className="rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50"
      >
        {busy ? "Generating…" : "Generate more ideas"}
      </button>
      {note && <p role="status" className="mt-3 text-base font-semibold text-[#0f2040]">{note}</p>}
      {!aiEnabled && (
        <p className="mt-3 text-base text-[#6b7280]">Based on today&apos;s news — AI not enabled.</p>
      )}
      {ideas.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-6 text-lg text-[#6b7280] shadow-md">
          No ideas yet. Fetch the news first, then generate ideas.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ideas.map((idea) => (
            <article key={idea.id} className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-100">
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-[#1e40af]">
                {TYPE_LABEL[idea.type] || idea.type}
              </span>
              <h2 className="mt-2 text-lg font-bold text-[#0f2040]">{idea.title}</h2>
              <p className="mt-2 text-base text-[#0f2040]">{idea.description}</p>
              <p className="mt-2 text-base text-[#6b7280]">For: {idea.audience}</p>
              <p className="mt-1 text-base text-[#0f2040]"><strong>First step:</strong> {idea.firstStep}</p>
              <p className="mt-2 text-base">
                Source story:{" "}
                <a href={idea.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2563eb]">
                  {idea.sourceTitle}
                </a>
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
