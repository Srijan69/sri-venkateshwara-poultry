// components/sections/Freshness.tsx
// ---------------------------------------------------------------------------
// Section 2 — the freshness story. Two ideas, side by side:
//
//   1. A "days since laid" meter that animates as it scrolls into view,
//      contrasting a supermarket egg (weeks in transit) with ours (this
//      morning). The gap is the whole argument for buying local.
//
//   2. A procedural egg that cracks open to reveal a vivid, standing yolk —
//      the shell parts along a jagged seam and the yolk scales in. The yolk
//      colour is read live from the shared order store, so once a visitor
//      configures their eggs below, this yolk matches their choice.
//
// Everything here is SVG + Framer Motion (no WebGL) so the section is cheap
// and razor-sharp. Motion collapses to a static "already revealed" state for
// visitors who prefer reduced motion.
// ---------------------------------------------------------------------------

"use client";

import { motion, type Variants } from "framer-motion";
import { Reveal } from "@/components/ui/Reveal";
import { PRODUCTS } from "@/lib/products";
import { useOrderStore } from "@/lib/store";
import { usePrefersReducedMotion } from "@/lib/hooks";

/* -------------------------------------------------------------------------- */
/* Freshness meter                                                            */
/* -------------------------------------------------------------------------- */

// The track represents ~45 days. A supermarket egg can easily be that old by
// the time it reaches a shelf; ours is measured in hours.
const TRACK_DAYS = 45;

function Bar({
  label,
  detail,
  days,
  fill,
  reduced,
  delay,
}: {
  label: string;
  detail: string;
  /** How many days old — drives the bar width against TRACK_DAYS. */
  days: number;
  fill: string;
  reduced: boolean;
  delay: number;
}) {
  // Never render a zero-width sliver — clamp to a visible minimum.
  const pct = Math.max(5, Math.min(100, (days / TRACK_DAYS) * 100));

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="text-sm font-medium text-ink-soft">{detail}</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-shell/60">
        <motion.div
          className="h-full rounded-full"
          style={{ background: fill }}
          initial={reduced ? false : { width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 1.1,
            delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
    </div>
  );
}

function FreshnessMeter({ reduced }: { reduced: boolean }) {
  return (
    <div className="rounded-3xl bg-cream/70 p-6 ring-1 ring-ink/5 backdrop-blur-sm sm:p-7">
      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-farm">
        Days from hen to home
      </p>
      <div className="flex flex-col gap-5">
        <Bar
          label="Supermarket egg"
          detail="up to 45 days"
          days={TRACK_DAYS}
          fill="linear-gradient(90deg, #c9bfa6, #a99f86)"
          reduced={reduced}
          delay={0.05}
        />
        <Bar
          label="Our egg"
          detail="laid today"
          days={2}
          fill="linear-gradient(90deg, #f5c542, #ffb020)"
          reduced={reduced}
          delay={0.25}
        />
      </div>
      <p className="mt-6 text-sm leading-relaxed text-ink-soft">
        A fresh egg stands tall — firm white, domed yolk. Weeks of cold storage
        flatten both. You can taste the difference on the first bite.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Crack-open egg (SVG)                                                        */
/* -------------------------------------------------------------------------- */

// Two shell halves that share one jagged seam, so they interlock into a whole
// egg at rest and tear cleanly apart on reveal.
const SHELL_LEFT =
  "M120 40 C 78 40, 55 95, 55 140 C 55 190, 88 220, 120 220 " +
  "L132 205 L110 185 L130 160 L108 135 L128 110 L110 85 L126 62 Z";
const SHELL_RIGHT =
  "M120 40 C 162 40, 185 95, 185 140 C 185 190, 152 220, 120 220 " +
  "L132 205 L110 185 L130 160 L108 135 L128 110 L110 85 L126 62 Z";
// Soft, slightly irregular puddle of egg white behind the shell.
const WHITE_BLOB =
  "M120 150 C 92 150, 66 168, 70 190 C 74 212, 104 220, 120 218 " +
  "C 138 220, 168 212, 170 189 C 172 167, 148 150, 120 150 Z";

function CrackEgg({
  yolk,
  reduced,
}: {
  yolk: string;
  reduced: boolean;
}) {
  // Reduced motion → render the final, already-cracked composition statically.
  const parent = reduced
    ? {}
    : {
        initial: "closed" as const,
        whileInView: "open" as const,
        viewport: { once: true, margin: "-120px" },
      };

  const halfLeft: Variants = {
    closed: { x: 0, rotate: 0 },
    open: {
      x: -52,
      rotate: -16,
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
  };
  const halfRight: Variants = {
    closed: { x: 0, rotate: 0 },
    open: {
      x: 52,
      rotate: 16,
      transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
  };
  const reveal: Variants = {
    closed: { scale: 0.2, opacity: 0 },
    open: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.7, delay: 0.35, ease: [0.34, 1.56, 0.64, 1] },
    },
  };

  // Static styles used when motion is disabled (mirror the "open" state).
  const staticLeft = reduced
    ? { transform: "translateX(-52px) rotate(-16deg)" }
    : undefined;
  const staticRight = reduced
    ? { transform: "translateX(52px) rotate(16deg)" }
    : undefined;

  return (
    <motion.svg
      viewBox="0 0 240 260"
      className="h-auto w-full max-w-md drop-shadow-[0_18px_30px_rgba(31,58,34,0.18)]"
      aria-hidden="true"
      {...parent}
    >
      {/* Egg white + yolk, drawn first so the shell hides them until it parts */}
      <motion.g
        variants={reduced ? undefined : reveal}
        style={{ transformOrigin: "120px 185px", transformBox: "view-box" }}
      >
        <path d={WHITE_BLOB} fill="#fdf6e3" />
        <circle cx="120" cy="186" r="30" fill={yolk} />
        {/* Little specular highlight to make the yolk read as glossy. */}
        <circle cx="110" cy="177" r="9" fill="#ffffff" opacity="0.5" />
      </motion.g>

      {/* Right shell half */}
      <motion.path
        d={SHELL_RIGHT}
        fill="#f3ead6"
        stroke="#e4d7bb"
        strokeWidth="2"
        variants={reduced ? undefined : halfRight}
        style={{
          transformOrigin: "120px 130px",
          transformBox: "view-box",
          ...staticRight,
        }}
      />
      {/* Left shell half */}
      <motion.path
        d={SHELL_LEFT}
        fill="#faf3e2"
        stroke="#e4d7bb"
        strokeWidth="2"
        variants={reduced ? undefined : halfLeft}
        style={{
          transformOrigin: "120px 130px",
          transformBox: "view-box",
          ...staticLeft,
        }}
      />
    </motion.svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Section                                                                     */
/* -------------------------------------------------------------------------- */

export default function Freshness() {
  const reduced = usePrefersReducedMotion();
  // Tie the yolk colour to the visitor's current egg choice for cohesion.
  const eggType = useOrderStore((s) => s.eggType);
  const yolk = PRODUCTS[eggType].yolkColor;

  return (
    <section
      id="freshness"
      className="relative overflow-hidden bg-cream py-24 sm:py-32"
    >
      {/* Soft radial warmth in the corner */}
      <div
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245,197,66,0.35), rgba(245,197,66,0))",
        }}
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-6 lg:grid-cols-2 lg:gap-20">
        {/* Left: story + meter */}
        <div>
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-farm">
              Why freshness matters
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h2 className="font-display text-3xl font-semibold leading-tight text-forest-deep sm:text-4xl lg:text-5xl">
              Most eggs are weeks old
              <br />
              <span className="text-farm">before you crack them.</span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
              By the time a carton reaches a supermarket shelf, it has often
              travelled for weeks. Ours skip the warehouse entirely — collected
              at dawn and delivered to your door the same day.
            </p>
          </Reveal>

          <div className="mt-9">
            <Reveal delay={0.15}>
              <FreshnessMeter reduced={reduced} />
            </Reveal>
          </div>
        </div>

        {/* Right: the crack-open reveal */}
        <div className="flex items-center justify-center">
          <CrackEgg yolk={yolk} reduced={reduced} />
        </div>
      </div>
    </section>
  );
}
