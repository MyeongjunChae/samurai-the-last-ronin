import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;

export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToElement(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  const offset = id === "home" ? 0 : -8;
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, duration: 1.6 });
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function scrollToChapter(index: number): void {
  scrollToElement(`chapter-${Math.max(1, Math.min(6, index + 1))}`);
}

export function scrollToTop(): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.8 });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
