import Link from "next/link";
import { Suspense } from "react";
import { SearchBar } from "./SearchBar";

export function Nav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-4 px-4 py-4">
        <Link href="/" className="text-2xl font-extrabold text-[#0f2040]">
          Civil News <span className="text-[#2563eb]">Hub</span>
        </Link>
        <nav aria-label="Main navigation" className="flex flex-wrap gap-4 text-base font-semibold">
          <Link href="/" className="text-[#2563eb] hover:text-[#1e40af]">Home</Link>
          <Link href="/#topics" className="text-[#2563eb] hover:text-[#1e40af]">Topics</Link>
          <Link href="/research" className="text-[#2563eb] hover:text-[#1e40af]">Research</Link>
          <Link href="/ideas" className="text-[#2563eb] hover:text-[#1e40af]">Ideas</Link>
          <Link href="/briefing" className="text-[#2563eb] hover:text-[#1e40af]">Briefing</Link>
        </nav>
        <div className="ml-auto">
          <Suspense>
            <SearchBar />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
