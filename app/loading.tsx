import { Suspense } from "react";
import { SkeletonCard } from "@/components/ArticleCard";

export default function Loading() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3" aria-label="Loading news">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
