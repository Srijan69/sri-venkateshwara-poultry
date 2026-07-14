// components/providers/SmoothScroll.tsx
// ---------------------------------------------------------------------------
// Single client boundary that wraps the whole app with:
//   1. Lenis momentum smooth-scrolling (disabled under reduced-motion), and
//   2. Framer Motion's reducedMotion="user" config, so every animation in
//      the tree automatically respects the OS "reduce motion" setting.
// ---------------------------------------------------------------------------

"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { registerLenis } from "@/lib/scroll";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Honour reduced-motion: skip Lenis entirely and let the browser scroll
    // natively (which stays instant/snappy).
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      // easeOutExpo — a soft, weighted glide that feels premium.
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    registerLenis(lenis);

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
