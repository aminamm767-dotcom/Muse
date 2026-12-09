"use client";
import { useEffect, useState } from "react";
import type { Article } from "@/lib/types";
import { ArticleCard } from "./ArticleCard";
import { getBookmarks } from "./BookmarkButton";

export function SavedSection() {
  const [saved, setSaved] = useState<Article[]>([]);
  const [loaded, setLoaded] = useState(false);
  async function load() {
    const ids = getBookmarks();
    if (!ids.length) {
      setSaved([]);
      setLoaded(true);
      return;
    }
    try {
      const res = await fetch("/api/news");
      const data = await res.json();
      const all: Article[] = data.articles || [];
      setSaved(all.filter((a) => ids.includes(a.id)));
    } catch {
      setSaved([]);
    }
    setLoaded(true);
  }
  useEffect(() => {
    load();
    window.addEventListener("cnh-bookmarks-changed", load);
    return () => window.removeEventListener("cnh-bookmarks-changed", load);
  }, []);
  if (!loaded) return null;
  if (!saved.length) {
    return (
      <p className="text-base text-[#6b7280]">
        No saved stories yet. Tap “Bookmark” on any story to save it here on this device.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {saved.map((a) => (
        <ArticleCard key={a.id} article={a} />
      ))}
    </div>
  );
}
