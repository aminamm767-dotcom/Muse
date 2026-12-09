import { NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { filterNews } from "@/lib/news";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const store = readStore();
    const articles = filterNews(store.articles, {
      topic: searchParams.get("topic") || undefined,
      search: searchParams.get("search") || undefined,
      date: searchParams.get("date") || undefined,
      sort: searchParams.get("sort") || undefined,
    });
    return NextResponse.json({ count: articles.length, articles });
  } catch (err) {
    return NextResponse.json({ error: "Could not load news.", detail: String(err) }, { status: 500 });
  }
}
