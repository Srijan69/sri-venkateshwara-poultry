// lib/scroll.ts
// ---------------------------------------------------------------------------
// Tiny bridge so anchor buttons can trigger Lenis smooth-scroll.
//
// The Lenis instance lives inside the SmoothScroll provider; it registers
// itself here on mount. `scrollToId` uses Lenis when available and falls back
// to native scrolling (used when the user prefers reduced motion).
// ---------------------------------------------------------------------------

"use client";

interface LenisLike {
  scrollTo: (
    target: string | HTMLElement | number,
    options?: { offset?: number; duration?: number }
  ) => void;
}

let lenisInstance: LenisLike | null = null;

export function registerLenis(instance: LenisLike | null): void {
  lenisInstance = instance;
}

export function scrollToId(id: string): void {
  const selector = id.startsWith("#") ? id : `#${id}`;
  if (lenisInstance) {
    lenisInstance.scrollTo(selector, { offset: 0 });
    return;
  }
  document
    .querySelector(selector)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}
