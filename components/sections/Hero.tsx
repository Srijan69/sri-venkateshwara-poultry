// components/sections/Hero.tsx
// ---------------------------------------------------------------------------
// Section 1 — the first-person, golden-hour farm. The procedural <FarmScene>
// fills the whole viewport as a live background; a legibility gradient and the
// headline sit on top. This is the emotional hook: you're standing in the
// field at sunrise, and today's eggs are right there in the grass.
//
// <FarmScene> is loaded client-only (ssr:false) with a warm gradient stand-in,
// so the heavy WebGL work never blocks first paint or server rendering.
// ---------------------------------------------------------------------------

"use client";

import dynamic from "next/dynamic";
import { motion, type Variants } from "framer-motion";
import { scrollToId } from "@/lib/scroll";
import { Button } from "@/components/ui/Button";

// Golden-hour gradient placeholder shown until the canvas mounts.
const SceneFallback = () => (
  <div
    className="absolute inset-0"
    style={{
      background:
        "linear-gradient(180deg, #f4a94e 0%, #ffcf7a 42%, #ffe6a3 100%)",
    }}
  />
);

const FarmScene = dynamic(() => import("@/components/three/FarmScene"), {
  ssr: false,
  loading: SceneFallback,
});

// Small stagger so the headline assembles line by line.
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const line: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden"
    >
      {/* Live procedural farm */}
      <FarmScene />

      {/* Legibility wash — darker toward the bottom where the text sits. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(31,58,34,0.28) 0%, rgba(31,58,34,0) 26%, rgba(31,58,34,0) 46%, rgba(31,58,34,0.55) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-24 sm:px-6 sm:pb-28">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-2xl"
        >
          <motion.p
            variants={line}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-black/20 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-cream backdrop-blur-sm"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-yolk" />
            Family poultry farm · since {String(2009)}
          </motion.p>

          <motion.h1
            variants={line}
            className="font-display text-[2.6rem] font-semibold leading-[1.05] text-cream drop-shadow-[0_2px_16px_rgba(31,58,34,0.45)] sm:text-6xl lg:text-7xl"
          >
            Laid this morning.
            <br />
            <span className="text-yolk italic">On your table today.</span>
          </motion.h1>

          <motion.p
            variants={line}
            className="mt-5 max-w-xl text-base leading-relaxed text-cream/90 drop-shadow sm:text-lg"
          >
            Fresh farm eggs from our hens to your kitchen — collected at dawn,
            never cold-stored for weeks. Pick your eggs, choose a tray, and book
            a delivery in under a minute.
          </motion.p>

          <motion.div
            variants={line}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Button size="lg" onClick={() => scrollToId("book")}>
              Book fresh eggs
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => scrollToId("configurator")}
            >
              Explore the eggs
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.button
        onClick={() => scrollToId("freshness")}
        aria-label="Scroll to learn more"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-cream/80 hover:text-cream"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
      >
        <motion.svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M12 4v14m0 0l6-6m-6 6l-6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </motion.button>
    </section>
  );
}
