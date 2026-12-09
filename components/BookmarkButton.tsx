"use client";
import { useEffect, useState } from "react";

export function getBookmarks(): string[] {
  try {
    return JSON.parse(localStorage.getItem("cnh-bookmarks") || "[]");
  } catch {
    return [];
  }
}

export function BookmarkButton({ articleId, title }: { articleId: string; title: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setSaved(getBookmarks().includes(articleId));
  }, [articleId]);
  function toggle() {
    const list = getBookmarks();
    const next = saved ? list.filter((id) => id !== articleId) : [...list, articleId];
    localStorage.setItem("cnh-bookmarks", JSON.stringify(next));
    setSaved(!saved);
    window.dispatchEvent(new Event("cnh-bookmarks-changed"));
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={saved ? `Remove bookmark: ${title}` : `Bookmark: ${title}`}
      className="rounded-full border border-[#2563eb] px-3 py-1 text-sm font-semibold text-[#2563eb] hover:bg-blue-50"
    >
      {saved ? "★ Saved" : "☆ Bookmark"}
    </button>
  );
}
