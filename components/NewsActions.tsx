"use client";
import { useState } from "react";
import type { Article } from "@/lib/types";

export function NewsActions({ article }: { article: Article }) {
  const [post, setPost] = useState("");
  const [research, setResearch] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  // Share the real story URL (the original publisher link) on both server
  // and client — using window.location.href here caused a hydration mismatch.
  const pageUrl = article.url;
  const shareText = encodeURIComponent(article.title);
  const shareUrl = encodeURIComponent(pageUrl);

  function generatePost() {
    const hashtags = `#CivilEngineering #Construction #${article.category.replace(/[^A-Za-z0-9]+/g, "")}`;
    const x = `${article.title.slice(0, 200)} ${hashtags}`.slice(0, 280);
    const linkedin = `${article.title}\n\n${article.summaryAI || "Read the full story at the original source."}\n\nSource: ${article.sourceName} — ${article.url}\n\n${hashtags}`;
    setPost(`X (≤280 chars):\n${x}\n\nLinkedIn:\n${linkedin}`);
    setNote("Post generated from the real story only — no invented facts.");
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNote(`${label} copied to clipboard.`);
    } catch {
      setNote("Copy failed — select the text and copy it manually.");
    }
  }

  async function doResearch() {
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/ai/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: article.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResearch(data.fallback?.explanation || data.error || "Research is not available right now.");
        setNote(data.aiEnabled === false ? "AI is not enabled — showing a non-AI explanation from the real story." : "");
        return;
      }
      setResearch(data.explanation || JSON.stringify(data));
      setNote("Saved to the Research library.");
    } catch {
      setResearch("Research failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0f2040]">Share this story</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#2563eb] px-4 py-2 font-bold text-white">Share on X</a>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#2563eb] px-4 py-2 font-bold text-white">Share on LinkedIn</a>
          <a href={`https://wa.me/?text=${shareText}%20${shareUrl}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#2563eb] px-4 py-2 font-bold text-white">Share on WhatsApp</a>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-[#0f2040]">AI Research</h2>
        <p className="mt-1 text-base text-[#6b7280]">Get a simple explanation of this story, with key points and terms explained.</p>
        <button type="button" onClick={doResearch} disabled={busy} className="mt-2 rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600 disabled:opacity-50">
          {busy ? "Researching…" : "AI Research"}
        </button>
        {research && (
          <div className="mt-3 whitespace-pre-wrap rounded-xl bg-blue-50 p-4 text-base text-[#0f2040]">{research}</div>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold text-[#0f2040]">Social post</h2>
        <button type="button" onClick={generatePost} className="mt-2 rounded-lg bg-[#f97316] px-5 py-2 font-bold text-white hover:bg-orange-600">
          Generate social post
        </button>
        {post && (
          <>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-base text-[#0f2040] ring-1 ring-slate-200">{post}</pre>
            <button type="button" onClick={() => copyText(post, "Social post")} className="mt-2 rounded-lg border border-[#2563eb] px-4 py-2 font-bold text-[#2563eb]">
              Copy post
            </button>
          </>
        )}
      </div>
      {note && <p role="status" className="text-base font-semibold text-[#0f2040]">{note}</p>}
    </div>
  );
}
