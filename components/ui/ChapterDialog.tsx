"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { scrollToChapter } from "@/lib/scroll";

interface ChapterDialogProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
}

export function ChapterDialog({ dialogRef }: ChapterDialogProps) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => dialog.removeAttribute("data-open");
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [dialogRef]);

  const handleChapter = (index: number) => {
    dialogRef.current?.close();
    requestAnimationFrame(() => scrollToChapter(index));
  };

  return (
    <dialog
      ref={dialogRef}
      className="chapter-dialog"
      aria-labelledby="chapter-dialog-title"
      onClose={() => dialogRef.current?.removeAttribute("data-open")}
    >
      <div className="chapter-dialog__inner">
        <div className="chapter-dialog__head">
          <div>
            <p className="eyebrow">The Path</p>
            <h2 id="chapter-dialog-title">Six Chapters</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close chapter navigation"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <ol className="chapter-list">
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.id}>
              <button type="button" onClick={() => handleChapter(index)}>
                <span className="chapter-list__number">{chapter.number}</span>
                <span className="chapter-list__body">
                  <span className="chapter-list__label">{chapter.label}</span>
                  <span className="chapter-list__title">{chapter.title}</span>
                </span>
                <span className="chapter-list__arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="chapter-dialog__note">Use the chapter list to travel directly. Your current scroll position is not changed until you choose a chapter.</p>
      </div>
    </dialog>
  );
}
