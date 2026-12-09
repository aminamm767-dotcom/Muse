"use client";
import { useState } from "react";
import type { Briefing } from "@/lib/types";

export function BriefingClient({ briefing }: { briefing: Briefing }) {
  const [note, setNote] = useState("");
  function plainText(): string {
    const lines = [
      `Civil News Hub — Daily Briefing ${briefing.date}`,
      "",
      ...briefing.stories.map((s, i) => `${i + 1}. ${s.title}\n   ${s.oneSentence}\n   ${s.url}`),
      "",
      `Why it matters for a civil engineering student: ${briefing.whyItMatters}`,
      "",
      "News is from the original publishers.",
    ];
    return lines.join("\n");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(plainText());
      setNote("Briefing copied as plain text.");
    } catch {
      setNote("Copy failed — select the text and copy it manually.");
    }
  }
  return (
    <div>
      <button type="button" onClick={copy} className="rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600">
        Copy whole briefing as plain text
      </button>
      {note && <p role="status" className="mt-2 text-base font-semibold text-[#0f2040]">{note}</p>}
    </div>
  );
}
