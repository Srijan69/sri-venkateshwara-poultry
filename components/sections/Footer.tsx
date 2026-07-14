// components/sections/Footer.tsx
// ---------------------------------------------------------------------------
// Section 5 — the footer. Bookends the page: the hero opens on a warm golden
// dawn, the footer closes on deep forest night. It gathers the practical bits
// (how to reach the farm, where it is, when it's open), repeats the primary
// "book" action one last time, and lists the egg range so the whole offer is
// legible without scrolling back up.
//
// Pure markup — no 3D, no scroll animation — so the bottom of the page is
// instant and calm after the interactive sections above.
// ---------------------------------------------------------------------------

"use client";

import { scrollToId } from "@/lib/scroll";
import { Button } from "@/components/ui/Button";
import { SITE, FARM } from "@/lib/config";
import { PRODUCT_LIST } from "@/lib/products";

const NAV = [
  { id: "freshness", label: "Why freshness" },
  { id: "configurator", label: "Our eggs" },
  { id: "book", label: "Book a tray" },
] as const;

/** Procedural egg wordmark — same ethos as the header, no photos anywhere. */
function EggMark() {
  return (
    <svg width="22" height="28" viewBox="0 0 20 26" aria-hidden="true">
      <path
        d="M10 1C5.5 1 1 9 1 15.5A9 9 0 0 0 19 15.5C19 9 14.5 1 10 1Z"
        fill="#f5c542"
        stroke="#cfe0b8"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="footer"
      className="relative overflow-hidden text-cream"
      style={{
        background:
          "linear-gradient(180deg, #17301b 0%, #12250f 60%, #0e1f0c 100%)",
      }}
    >
      {/* Soft warm glow bleeding up from the base, echoing the hero's dawn. */}
      <div
        className="pointer-events-none absolute -bottom-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245,197,66,0.35), rgba(245,197,66,0))",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        {/* Closing call to action */}
        <div className="flex flex-col items-center gap-6 border-b border-cream/10 py-16 text-center sm:py-20">
          <h2 className="max-w-2xl font-display text-3xl font-semibold leading-tight text-cream sm:text-4xl">
            Fresh eggs are one tap away.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-cream/70">
            Collected at dawn, delivered the same day. Book a tray and taste
            what a truly fresh egg is meant to be.
          </p>
          <Button size="lg" onClick={() => scrollToId("book")}>
            Book fresh eggs
          </Button>
        </div>

        {/* Detail columns */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <EggMark />
              <span className="font-display text-xl font-semibold text-cream">
                {SITE.shortName}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
              A family poultry farm since {FARM.established}. Honest eggs, raised
              nearby and delivered fresh — never trucked in from weeks away.
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Footer">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-yolk">
              Explore
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {NAV.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToId(item.id)}
                    className="text-sm text-cream/70 transition-colors hover:text-yolk"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Our eggs */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-yolk">
              Our eggs
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {PRODUCT_LIST.map((product) => (
                <li key={product.id} className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-cream/20"
                    style={{ background: product.shellColor }}
                  />
                  <span className="text-sm text-cream/70">{product.name}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-yolk">
              Reach us
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-cream/70">
              <li>
                <a
                  href={FARM.phoneHref}
                  className="transition-colors hover:text-yolk"
                >
                  {FARM.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={FARM.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-yolk"
                >
                  WhatsApp us
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${FARM.email}`}
                  className="transition-colors hover:text-yolk"
                >
                  {FARM.email}
                </a>
              </li>
              <li className="pt-1 text-cream/55">
                {FARM.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </li>
              <li className="text-cream/55">{FARM.hours}</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-cream/10 py-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-cream/50">
            © {FARM.established}–{year} {FARM.name}. All rights reserved.
          </p>
          <p className="text-xs text-cream/40">
            Every egg on this page is procedural 3D — no stock photos, anywhere.
          </p>
        </div>
      </div>
    </footer>
  );
}
