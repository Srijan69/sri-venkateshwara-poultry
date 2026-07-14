// components/sections/Configurator.tsx
// ---------------------------------------------------------------------------
// Section 3 — the interactive product configurator. A live, draggable 3D egg
// on the left; the choices that drive it on the right. Every control writes to
// the shared order store, so the egg, the tray preview further down, and the
// booking form all stay in lock-step with a single selection.
//
//   • Egg type  → changes the procedural shell colour on the 3D egg
//   • Tray size → sets how many eggs the booking preview will pack
//   • Quantity  → number of trays
//
// The price shown here is computed from the same lib/products.ts the server
// validates against, so the quoted total is the real total.
// ---------------------------------------------------------------------------

"use client";

import dynamic from "next/dynamic";
import { scrollToId } from "@/lib/scroll";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { useOrderStore, MAX_QUANTITY } from "@/lib/store";
import {
  PRODUCT_LIST,
  TRAY_SIZES,
  TRAY_LABELS,
  unitPriceFor,
  totalPriceFor,
  formatINR,
} from "@/lib/products";

// Warm stand-in while the WebGL egg mounts — a soft green glow, no layout jump.
const ShowcaseFallback = () => (
  <div className="grid h-full w-full place-items-center">
    <div className="h-40 w-32 animate-pulse rounded-[45%] bg-cream/25" />
  </div>
);

const EggShowcase = dynamic(() => import("@/components/three/EggShowcase"), {
  ssr: false,
  loading: ShowcaseFallback,
});

/* -------------------------------------------------------------------------- */
/* Egg-type picker                                                             */
/* -------------------------------------------------------------------------- */

function EggTypePicker() {
  const eggType = useOrderStore((s) => s.eggType);
  const setEggType = useOrderStore((s) => s.setEggType);

  return (
    <div className="flex flex-col gap-2.5">
      {PRODUCT_LIST.map((product) => {
        const active = product.id === eggType;
        return (
          <button
            key={product.id}
            type="button"
            onClick={() => setEggType(product.id)}
            aria-pressed={active}
            className={[
              "flex items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-all",
              active
                ? "border-yolk bg-white/10 ring-1 ring-yolk"
                : "border-cream/15 bg-white/[0.03] hover:border-cream/30 hover:bg-white/[0.06]",
            ].join(" ")}
          >
            {/* Shell-colour swatch */}
            <span
              className="h-9 w-9 shrink-0 rounded-full ring-1 ring-black/10"
              style={{ background: product.shellColor }}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-cream">
                {product.name}
              </span>
              <span className="block truncate text-xs text-cream/60">
                {product.tagline}
              </span>
            </span>
            {active && (
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-yolk text-forest-deep">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tray-size picker                                                            */
/* -------------------------------------------------------------------------- */

function TraySizePicker() {
  const eggType = useOrderStore((s) => s.eggType);
  const traySize = useOrderStore((s) => s.traySize);
  const setTraySize = useOrderStore((s) => s.setTraySize);

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {TRAY_SIZES.map((size) => {
        const active = size === traySize;
        return (
          <button
            key={size}
            type="button"
            onClick={() => setTraySize(size)}
            aria-pressed={active}
            className={[
              "flex flex-col items-center gap-0.5 rounded-2xl border px-2 py-3 transition-all",
              active
                ? "border-yolk bg-white/10 ring-1 ring-yolk"
                : "border-cream/15 bg-white/[0.03] hover:border-cream/30 hover:bg-white/[0.06]",
            ].join(" ")}
          >
            <span className="text-lg font-bold text-cream">{size}</span>
            <span className="text-[0.7rem] font-medium text-cream/60">
              {TRAY_LABELS[size]}
            </span>
            <span className="mt-0.5 text-xs font-semibold text-yolk">
              {formatINR(unitPriceFor(eggType, size))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Quantity stepper                                                            */
/* -------------------------------------------------------------------------- */

function QuantityStepper() {
  const quantity = useOrderStore((s) => s.quantity);
  const increment = useOrderStore((s) => s.increment);
  const decrement = useOrderStore((s) => s.decrement);

  const btn =
    "grid h-10 w-10 place-items-center rounded-full bg-white/10 text-xl font-bold text-cream " +
    "transition-colors hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-white/10";

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={decrement}
        disabled={quantity <= 1}
        aria-label="Fewer trays"
        className={btn}
      >
        −
      </button>
      <span
        className="min-w-[2.5ch] text-center text-2xl font-bold text-cream"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={quantity >= MAX_QUANTITY}
        aria-label="More trays"
        className={btn}
      >
        +
      </button>
      <span className="text-sm text-cream/60">
        {quantity === 1 ? "tray" : "trays"}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Section                                                                     */
/* -------------------------------------------------------------------------- */

export default function Configurator() {
  const eggType = useOrderStore((s) => s.eggType);
  const traySize = useOrderStore((s) => s.traySize);
  const quantity = useOrderStore((s) => s.quantity);
  const total = totalPriceFor(eggType, traySize, quantity);

  return (
    <section
      id="configurator"
      className="relative overflow-hidden py-24 sm:py-32"
      style={{
        background:
          "linear-gradient(165deg, #24432b 0%, #1f3a22 55%, #17301b 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-yolk">
              Build your order
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-3xl font-semibold leading-tight text-cream sm:text-4xl lg:text-5xl">
              Meet your eggs. Give them a spin.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-cream/70">
              Drag to rotate. Pick a type and a tray size — the price updates
              live, and the exact tray you choose is previewed when you book.
            </p>
          </Reveal>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          {/* Live 3D egg */}
          <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[500px]">
            <EggShowcase />
            <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-medium text-cream/45">
              Drag to rotate
            </p>
          </div>

          {/* Controls */}
          <Reveal delay={0.1} y={32}>
            <div className="rounded-3xl bg-black/15 p-6 ring-1 ring-cream/10 sm:p-8">
              <label className="mb-2.5 block text-sm font-semibold text-cream/80">
                Choose your egg
              </label>
              <EggTypePicker />

              <label className="mb-2.5 mt-7 block text-sm font-semibold text-cream/80">
                Tray size
              </label>
              <TraySizePicker />

              <label className="mb-2.5 mt-7 block text-sm font-semibold text-cream/80">
                How many trays?
              </label>
              <QuantityStepper />

              {/* Running total */}
              <div className="mt-8 flex items-end justify-between border-t border-cream/10 pt-6">
                <div>
                  <p className="text-xs uppercase tracking-wide text-cream/50">
                    Total
                  </p>
                  <p className="font-display text-4xl font-semibold text-yolk">
                    {formatINR(total)}
                  </p>
                </div>
                <Button size="lg" onClick={() => scrollToId("book")}>
                  Book this
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
