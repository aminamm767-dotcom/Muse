import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { aiConfig, AI_PAUSED_MESSAGE, AI_FREE_MESSAGE } from "@/lib/ai";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Civil News Hub — Civil Engineering News for Students",
  description:
    "Today's civil engineering news from trusted publishers, explained in simple English for students.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ai = aiConfig();
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-white text-[#0f2040]">
        <Nav />
        {!ai.enabled && (
          <div role="status" className="bg-amber-100 px-4 py-2 text-center text-base font-semibold text-[#0f2040]">
            {AI_PAUSED_MESSAGE}
          </div>
        )}
        {ai.enabled && ai.provider === "pollinations" && (
          <div role="status" className="bg-blue-100 px-4 py-2 text-center text-base font-semibold text-[#0f2040]">
            {AI_FREE_MESSAGE}
          </div>
        )}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50 px-4 py-8">
          <div className="mx-auto max-w-[1200px] text-base text-[#6b7280]">
            <p className="font-bold text-[#0f2040]">Sources</p>
            <p>
              ENR (Engineering News-Record) · Construction Dive · New Civil Engineer · Construction News (UK) · The
              Construction Index · Global Construction Review · Construction Enquirer
            </p>
            <p>News is from the original publishers. See <a href="/sources" className="font-semibold text-[#2563eb]">Sources</a> for the full feed list (also in SOURCES.md in the repository).</p>
            <p className="mt-2">Civil News Hub — made for civil engineering students.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
