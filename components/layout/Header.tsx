// components/layout/Header.tsx
// ---------------------------------------------------------------------------
// Sticky top bar. Transparent while sitting over the hero, then fades to a
// solid cream bar with a subtle shadow once the user scrolls past the fold.
// The persistent "Book eggs" button keeps the primary action one tap away from
// anywhere on the page — the whole site exists to make booking effortless.
// ---------------------------------------------------------------------------

"use client";

import { useEffect, useState } from "react";
import { SITE, FARM } from "@/lib/config";
import { scrollToId } from "@/lib/scroll";
import { Button } from "@/components/ui/Button";

const NAV = [
  { id: "freshness", label: "Freshness" },
  { id: "configurator", label: "Our eggs" },
  { id: "book", label: "Book" },
] as const;

/** Small procedural egg wordmark — matches the "no photos" ethos. */
function EggMark() {
  return (
    <svg width="20" height="26" viewBox="0 0 20 26" aria-hidden="true">
      <path
        d="M10 1C5.5 1 1 9 1 15.5A9 9 0 0 0 19 15.5C19 9 14.5 1 10 1Z"
        fill="#f5c542"
        stroke="#4d7c3a"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export default function Header() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        solid
          ? "bg-cream/90 shadow-sm shadow-ink/5 backdrop-blur-md"
          : "bg-transparent",
      ].join(" ")}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => scrollToId("hero")}
          className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yolk"
          aria-label={`${SITE.name} — back to top`}
        >
          <EggMark />
          <span
            className={[
              "font-display text-lg font-semibold leading-none tracking-tight transition-colors",
              solid ? "text-forest-deep" : "text-cream drop-shadow",
            ].join(" ")}
          >
            {SITE.shortName}
          </span>
        </button>

        {/* Center nav — desktop only */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToId(item.id)}
              className={[
                "text-sm font-semibold transition-colors hover:text-yolk",
                solid ? "text-ink-soft" : "text-cream/90 drop-shadow",
              ].join(" ")}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <a
            href={FARM.phoneHref}
            className={[
              "hidden text-sm font-semibold transition-colors hover:text-yolk sm:block",
              solid ? "text-ink-soft" : "text-cream/90 drop-shadow",
            ].join(" ")}
          >
            {FARM.phoneDisplay}
          </a>
          <Button onClick={() => scrollToId("book")} size="md">
            Book eggs
          </Button>
        </div>
      </div>
    </header>
  );
}
