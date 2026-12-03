"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { CHAPTERS } from "@/lib/chapters";
import { cinematicState } from "@/lib/cinematic";
import { ambientAudio } from "@/lib/audio";
import { scrollToChapter } from "@/lib/scroll";

export function ExperienceUI() {
  const [activeChapter, setActiveChapter] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [soundError, setSoundError] = useState(false);
  const fill = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const progressbar = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  useEffect(() => {
    let lastChapter = -1;
    const tick = () => {
      const p = Math.max(0, Math.min(1, cinematicState.scroll));
      if (fill.current) fill.current.style.setProperty("--progress", String(p));
      if (percent.current) percent.current.textContent = `${Math.round(p * 100).toString().padStart(2, "0")}%`;
      if (progressbar.current) progressbar.current.setAttribute("aria-valuenow", String(Math.round(p * 100)));
      if (cinematicState.chapter !== lastChapter) {
        lastChapter = cinematicState.chapter;
        setActiveChapter(cinematicState.chapter);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  const toggleSound = async () => {
    setSoundError(false);
    if (soundOn) {
      ambientAudio.stop();
      setSoundOn(false);
      cinematicState.soundOn = false;
      return;
    }
    const ok = await ambientAudio.start();
    if (ok) {
      setSoundOn(true);
      cinematicState.soundOn = true;
    } else {
      setSoundError(true);
    }
  };

  const chapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <>
      <div className="scroll-progress">
        <div className="scroll-progress__top">
          <span className="scroll-progress__index">
            {String(activeChapter + 1).padStart(2, "0")} <span>/ 06</span>
          </span>
          <span ref={percent} className="scroll-progress__percent" aria-hidden="true">
            00%
          </span>
        </div>
        <div
          ref={progressbar}
          className="scroll-progress__track"
          role="progressbar"
          aria-label="Story scroll progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <span ref={fill} className="scroll-progress__fill" aria-hidden="true" />
          {CHAPTERS.map((item, index) => (
            <span
              key={item.id}
              className={`scroll-progress__tick${index <= activeChapter ? " is-past" : ""}`}
              style={{ top: `${(index / (CHAPTERS.length - 1)) * 100}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <p className="scroll-progress__chapter" aria-live="polite">
          <span className="scroll-progress__roman">Chapter {chapter.number}</span>
          <span className="scroll-progress__label">{chapter.label}</span>
        </p>
        <nav className="chapter-rail" aria-label="Jump to chapter">
          {CHAPTERS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={index === activeChapter ? "is-active" : undefined}
              onClick={() => scrollToChapter(index)}
              aria-label={`Chapter ${item.number}, ${item.label}`}
              aria-current={index === activeChapter ? "step" : undefined}
            >
              <span>{item.number}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="sound-control">
        <button
          type="button"
          className={`sound-toggle${soundOn ? " is-on" : ""}`}
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Sound on, mute ambient sound" : "Sound off, enable ambient sound"}
          title={soundError ? "Audio is unavailable in this browser" : soundOn ? "Mute ambient sound" : "Enable ambient sound"}
        >
          {soundOn ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
          <span>{soundOn ? "Sound on" : "Sound off"}</span>
        </button>
        <p className="sound-note" aria-hidden="true">
          Ambient audio · optional
        </p>
      </div>
    </>
  );
}
