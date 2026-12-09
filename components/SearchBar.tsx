"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("search") || "");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const p = new URLSearchParams(params.toString());
        if (q.trim()) p.set("search", q.trim());
        else p.delete("search");
        router.push(`/?${p.toString()}`);
      }}
      className="flex w-full max-w-md gap-2"
    >
      <label htmlFor="site-search" className="sr-only">
        Search news
      </label>
      <input
        id="site-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search news…"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base text-[#0f2040] focus:border-[#2563eb] focus:outline-none"
      />
      <button type="submit" className="rounded-lg bg-[#f97316] px-4 py-2 font-bold text-white hover:bg-orange-600">
        Search
      </button>
    </form>
  );
}
