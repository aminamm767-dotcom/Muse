"use client";
import { useState } from "react";

export function ArticleImage({ src, alt, topic }: { src: string; alt: string; topic: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-44 w-full items-center justify-center bg-[#dbeafe] px-4 text-center text-lg font-bold text-[#0f2040]">
        {topic}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-44 w-full object-cover"
    />
  );
}
