// components/ui/Reveal.tsx
// ---------------------------------------------------------------------------
// A tiny scroll-into-view wrapper. Children fade + rise once as they enter the
// viewport. Because the whole app is wrapped in <MotionConfig reducedMotion=
// "user">, this collapses to a plain fade (no movement) for users who ask for
// reduced motion — no extra handling needed here.
// ---------------------------------------------------------------------------

"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
