"use client";

import { ArrowDown, ArrowRight, RotateCcw } from "lucide-react";
import { CHAPTERS, type Chapter } from "@/lib/chapters";
import { scrollToChapter, scrollToElement, scrollToTop } from "@/lib/scroll";

interface StorySectionsProps {
  onOpenChapters: () => void;
}

export function StorySections({ onOpenChapters }: StorySectionsProps) {
  return (
    <>
      <div id="home" className="home-anchor" aria-hidden="true" />
      <main id="main" className="story" aria-label="SAMURAI — The Last Ronin story">
        {CHAPTERS.map((chapter, index) => (
          <ChapterSection
            key={chapter.id}
            chapter={chapter}
            index={index}
            onOpenChapters={onOpenChapters}
          />
        ))}
      </main>
      <Footer onOpenChapters={onOpenChapters} />
    </>
  );
}

function ChapterSection({
  chapter,
  index,
  onOpenChapters,
}: {
  chapter: Chapter;
  index: number;
  onOpenChapters: () => void;
}) {
  const Heading = index === 0 ? "h1" : "h2";
  const isFinal = index === CHAPTERS.length - 1;

  return (
    <section
      id={chapter.id}
      className={`chapter chapter--${chapter.scene} chapter--align-${chapter.align}`}
      aria-labelledby={`${chapter.id}-title`}
      data-chapter={index}
    >
      <div className="chapter__grid" aria-hidden="true">
        <span className="chapter__grid-line" />
      </div>
      <span className="chapter__jp" aria-hidden="true">
        {chapter.jp}
      </span>
      <div className="chapter__inner">
        <div className="chapter__content">
          <div className="chapter__meta">
            <span className="chapter__number" aria-hidden="true">
              {chapter.number}
            </span>
            <p className="eyebrow">{chapter.eyebrow}</p>
          </div>

          <Heading id={`${chapter.id}-title`} className="chapter__title">
            {chapter.titleLines.map((line, lineIndex) => (
              <span className={`chapter__title-line${lineIndex === chapter.titleLines.length - 1 ? " is-last" : ""}`} key={line}>
                {line}
              </span>
            ))}
          </Heading>

          <p className="chapter__description">{chapter.description}</p>

          {index === 0 && (
            <div className="chapter__actions">
              <button
                type="button"
                className="button button--primary"
                onClick={() => scrollToChapter(1)}
              >
                Begin the Journey
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button type="button" className="button button--ghost" onClick={onOpenChapters}>
                Explore the Story
              </button>
            </div>
          )}

          {isFinal && (
            <div className="chapter__actions chapter__actions--final">
              <button type="button" className="button button--primary" onClick={() => scrollToChapter(0)}>
                Walk the Path Again
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button type="button" className="button button--ghost" onClick={scrollToTop}>
                Return to the Beginning
              </button>
            </div>
          )}

          <p className="chapter__count" aria-hidden="true">
            {String(index + 1).padStart(2, "0")} <span>/ 06</span>
          </p>

          {index === 0 && (
            <div className="scroll-cue" aria-hidden="true">
              <span>Scroll to enter</span>
              <ArrowDown size={14} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Footer({ onOpenChapters }: { onOpenChapters: () => void }) {
  return (
    <footer id="about" className="about" aria-labelledby="about-title">
      <div className="about__inner">
        <div className="about__intro">
          <p className="eyebrow">About the Experience</p>
          <h2 id="about-title" className="about__title">
            A quiet legend,
            <br />
            told in light and shadow.
          </h2>
          <p className="about__copy">
            SAMURAI — The Last Ronin is an original, fictional cinematic web experience. It follows a
            masterless warrior through six connected environments: a rain-soaked village, a bamboo
            forest, a moonlit shrine, a fortress, a final duel and a sunrise road. Every 3D
            environment and character is built procedurally for the web; no game assets or third-party
            character designs are used.
          </p>
          <p className="about__copy">
            The experience is designed to be read as well as watched. All narrative content remains
            available without WebGL, and the site honors reduced-motion preferences throughout.
          </p>
        </div>

        <div className="about__chapters">
          <p className="eyebrow">The Six Chapters</p>
          <ol className="about__chapter-list">
            {CHAPTERS.map((chapter, index) => (
              <li key={chapter.id}>
                <button type="button" onClick={() => scrollToChapter(index)}>
                  <span>{chapter.number}</span>
                  <strong>{chapter.label}</strong>
                  <span className="about__chapter-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="text-button" onClick={onOpenChapters}>
            Open chapter navigation
          </button>
        </div>

        <div className="about__details">
          <div>
            <p className="eyebrow">Craft</p>
            <p>Next.js · React Three Fiber · Three.js · GSAP · Lenis</p>
          </div>
          <div>
            <p className="eyebrow">Privacy</p>
            <p>No accounts, tracking pixels, payment flows or personal data collection.</p>
          </div>
          <div>
            <p className="eyebrow">Disclaimer</p>
            <p>
              An original work of fiction inspired by Japanese cinematic aesthetics. Any resemblance
              to real people or existing copyrighted characters is unintended.
            </p>
          </div>
        </div>

        <div className="about__bottom">
          <p>© {new Date().getFullYear()} LAST RONIN STUDIO. All original content.</p>
          <div className="about__bottom-actions">
            <button type="button" className="text-button" onClick={scrollToTop}>
              Return to the beginning
            </button>
            <button type="button" className="text-button" onClick={() => scrollToElement("chapter-5")}>
              Revisit the duel
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
