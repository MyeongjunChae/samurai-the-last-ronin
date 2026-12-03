"use client";

import { CHAPTERS } from "@/lib/chapters";

export function BackdropFallback({ activeChapter }: { activeChapter: number }) {
  return (
    <div className="fallback" aria-hidden="true">
      {CHAPTERS.map((chapter, index) => (
        <div
          key={chapter.id}
          className={`fallback__scene fallback__scene--${chapter.scene}${index === activeChapter ? " is-active" : ""}`}
        />
      ))}
      <div className="fallback__grain" />
      <div className="fallback__vignette" />
    </div>
  );
}
