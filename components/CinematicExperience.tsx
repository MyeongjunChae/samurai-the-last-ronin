"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cinematicState, clamp01 } from "@/lib/cinematic";
import { setLenis } from "@/lib/scroll";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { ExperienceUI } from "@/components/ui/ExperienceUI";
import { StorySections } from "@/components/ui/StorySections";
import { ChapterDialog } from "@/components/ui/ChapterDialog";
import { BackdropFallback } from "@/components/ui/BackdropFallback";
import { WebGLBoundary } from "@/components/ui/WebGLBoundary";

const SamuraiExperience = dynamic(() => import("@/components/three/SamuraiExperience"), {
  ssr: false,
  loading: () => null,
});

interface SectionMetric {
  top: number;
  height: number;
}

export default function CinematicExperience() {
  const [webglStatus, setWebglStatus] = useState<"ready" | "failed">("ready");
  const [activeChapter, setActiveChapter] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const chapterDialogRef = useRef<HTMLDialogElement>(null);
  const metrics = useRef<SectionMetric[]>([]);
  const storyBottom = useRef(0);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const lastFrameTime = useRef(0);

  useEffect(() => {
    // The static fallback is always painted first. The WebGL boundary takes over
    // if the browser cannot create a context, so no expensive preflight context is needed.
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const reduced = media.matches;
      setReducedMotion(reduced);
      cinematicState.reducedMotion = reduced;
      document.documentElement.dataset.motion = reduced ? "reduced" : "full";
      setMotionReady(true);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (webglStatus === "failed") {
      const timer = window.setTimeout(() => setIntroComplete(true), 450);
      return () => window.clearTimeout(timer);
    }
    if (webglStatus === "ready" && canvasReady) {
      const timer = window.setTimeout(() => setIntroComplete(true), 800);
      return () => window.clearTimeout(timer);
    }
  }, [canvasReady, webglStatus]);

  useEffect(() => {
    if (!motionReady) return;
    document.documentElement.dataset.chapter = String(activeChapter);
  }, [activeChapter, motionReady]);

  // Smooth scrolling and the master scroll → camera state bridge.
  useEffect(() => {
    if (!motionReady) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".chapter"));
    if (sections.length === 0) return;

    const measure = () => {
      metrics.current = sections.map((section) => {
        const rect = section.getBoundingClientRect();
        return { top: rect.top + window.scrollY, height: Math.max(1, rect.height) };
      });
      const last = metrics.current[metrics.current.length - 1];
      storyBottom.current = last.top + last.height;
      ScrollTrigger.refresh();
    };
    measure();

    let lenis: Lenis | null = null;
    let ticker: ((time: number) => void) | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      ticker = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(ticker);
      gsap.ticker.lagSmoothing(0);
    }

    const onResize = () => {
      measure();
    };
    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(document.body);
    window.addEventListener("resize", onResize, { passive: true });

    const updatePointer = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerTarget.current.x = (event.clientX / window.innerWidth - 0.5) * 1.35;
      pointerTarget.current.y = (event.clientY / window.innerHeight - 0.5) * 1.05;
    };
    const resetPointer = () => {
      pointerTarget.current.x = 0;
      pointerTarget.current.y = 0;
    };
    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("pointerleave", resetPointer);

    let raf = 0;
    let chapterCache = -1;
    const frame = (now: number) => {
      const dt = lastFrameTime.current ? Math.min(0.05, (now - lastFrameTime.current) / 1000) : 0.016;
      lastFrameTime.current = now;
      const scrollY = window.scrollY;
      let chapter = 0;
      for (let i = 0; i < metrics.current.length; i += 1) {
        if (scrollY >= metrics.current[i].top - 2) chapter = i;
      }
      const metric = metrics.current[chapter] ?? metrics.current[0];
      // Progress through the window where this chapter occupies the screen,
      // not through the full (taller) section. This keeps camera moves and
      // choreography aligned with the copy the visitor is actually reading.
      const span = Math.max(window.innerHeight * 0.4, metric.height - window.innerHeight);
      const local = clamp01((scrollY - metric.top) / span);
      const storyEnd = Math.max(1, storyBottom.current - window.innerHeight);
      cinematicState.scroll = clamp01(scrollY / storyEnd);
      cinematicState.chapterFloat = chapter + local;
      cinematicState.chapter = chapter;
      cinematicState.local = local;
      cinematicState.elapsed = now / 1000;

      const smooth = 1 - Math.exp(-dt * 4);
      cinematicState.pointerX += (pointerTarget.current.x - cinematicState.pointerX) * smooth;
      cinematicState.pointerY += (pointerTarget.current.y - cinematicState.pointerY) * smooth;

      if (chapter !== chapterCache) {
        chapterCache = chapter;
        setActiveChapter(chapter);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    gsap.registerPlugin(ScrollTrigger);
    let context: gsap.Context | null = null;
    if (!reducedMotion) {
      context = gsap.context(() => {
        sections.forEach((section, index) => {
          const content = section.querySelector<HTMLElement>(".chapter__content");
          if (!content) return;
          if (index === 0) {
            const heroItems = content.querySelectorAll(
              ".chapter__meta, .chapter__title-line, .chapter__description, .chapter__actions, .scroll-cue",
            );
            gsap.fromTo(
              heroItems,
              { autoAlpha: 0, y: 34 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 1.05,
                stagger: 0.11,
                ease: "power3.out",
                delay: 0.55,
              },
            );
            gsap.to(content, {
              autoAlpha: 0,
              y: -55,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom 30%",
                scrub: 0.7,
                invalidateOnRefresh: true,
              },
            });
          } else {
            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: "top 88%",
                end: "bottom 12%",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            });
            timeline
              .fromTo(content, { autoAlpha: 0, y: 76 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" })
              .to(content, { autoAlpha: 1, duration: 2.4 })
              .to(content, { autoAlpha: 0, y: -55, duration: 0.85, ease: "power2.in" });
          }
        });
      });
      ScrollTrigger.refresh();
    } else {
      gsap.set(sections.map((section) => section.querySelector(".chapter__content")).filter(Boolean), {
        clearProps: "all",
        autoAlpha: 1,
      });
    }

    const timer = window.setTimeout(measure, 350);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("pointerleave", resetPointer);
      if (ticker) gsap.ticker.remove(ticker);
      context?.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger && sections.includes(trigger.trigger as HTMLElement)) trigger.kill();
      });
      lenis?.destroy();
      setLenis(null);
      lastFrameTime.current = 0;
    };
  }, [motionReady, reducedMotion]);

  const handleCanvasReady = useCallback(() => setCanvasReady(true), []);
  const handleCanvasFailure = useCallback(() => {
    setWebglStatus("failed");
    setCanvasReady(false);
  }, []);  const openChapters = useCallback(() => chapterDialogRef.current?.showModal(), []);

  return (
    <>
      <BackdropFallback activeChapter={activeChapter} />
      {webglStatus === "ready" && (
        <WebGLBoundary onError={handleCanvasFailure} fallback={null}>
          <SamuraiExperience onReady={handleCanvasReady} onContextLost={handleCanvasFailure} />
        </WebGLBoundary>
      )}
      <div className="atmosphere-grain" aria-hidden="true" />
      <SiteHeader onOpenChapters={openChapters} />
      <ExperienceUI />
      <StorySections onOpenChapters={openChapters} />
      <ChapterDialog dialogRef={chapterDialogRef} />
      <div className={`intro-veil${introComplete ? " is-done" : ""}`} aria-hidden={introComplete}>
        <div className="intro-veil__content">
          <span className="intro-veil__kanji">侍</span>
          <p className="intro-veil__kicker">A Legend Written in Silence</p>
          <p className="intro-veil__title">THE LAST RONIN</p>
          <span className="intro-veil__line">
            <span />
          </span>
          <p className="intro-veil__status">
            {webglStatus === "failed" ? "Entering the static edition" : "Entering the world"}
          </p>
        </div>
      </div>
    </>
  );
}
