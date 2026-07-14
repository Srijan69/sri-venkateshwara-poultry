// components/sections/Booking.tsx
// ---------------------------------------------------------------------------
// Section 4 — the booking flow. The whole site funnels here.
//
//   • Left:  a live 3D preview of the *exact* tray being ordered (count + shell
//            colour read from the shared store) plus an order summary and the
//            running total.
//   • Right: the details form (name, phone, delivery date, address, notes).
//
// On submit we POST the selection to /api/bookings. The server recomputes the
// price from lib/products.ts and ignores whatever total we show here, so the
// number the customer sees is honest but the number that gets stored is
// server-authoritative. On success we swap the form for a confirmation card
// built from the summary the server echoes back.
//
// The form is deliberately plain controlled React state — no form library —
// because it is small and the validation that matters lives on the server.
// ---------------------------------------------------------------------------

"use client";

import { useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { Reveal } from "@/components/ui/Reveal";
import { useOrderStore } from "@/lib/store";
import {
  PRODUCTS,
  TRAY_LABELS,
  totalPriceFor,
  formatINR,
  type EggType,
  type TraySize,
} from "@/lib/products";
import { FARM } from "@/lib/config";

// The tray preview is WebGL — load it only on the client, with a soft
// placeholder so the card never collapses while three.js boots.
const TrayFallback = () => (
  <div className="grid h-full w-full place-items-center">
    <div className="h-24 w-40 animate-pulse rounded-2xl bg-forest/10" />
  </div>
);

const TrayPreview = dynamic(() => import("@/components/three/TrayPreview"), {
  ssr: false,
  loading: TrayFallback,
});

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

/** The server-authoritative summary echoed back on a successful booking. */
interface BookingConfirmation {
  customer_name: string;
  delivery_date: string;
  egg_type: EggType;
  tray_size: TraySize;
  quantity: number;
  total_price: number;
}

type Status = "idle" | "submitting" | "error";

/* -------------------------------------------------------------------------- */
/* Small helpers                                                               */
/* -------------------------------------------------------------------------- */

/** Today as YYYY-MM-DD in the visitor's local time — used as the date floor. */
function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "Wednesday, 16 July 2026" — friendly rendering of a YYYY-MM-DD string. */
function formatDeliveryDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/* -------------------------------------------------------------------------- */
/* Order summary (left column, under the tray)                                 */
/* -------------------------------------------------------------------------- */

function OrderSummary() {
  const eggType = useOrderStore((s) => s.eggType);
  const traySize = useOrderStore((s) => s.traySize);
  const quantity = useOrderStore((s) => s.quantity);
  const total = totalPriceFor(eggType, traySize, quantity);

  const rows: [string, string][] = [
    ["Egg", PRODUCTS[eggType].name],
    ["Tray", `${TRAY_LABELS[traySize]} · ${traySize} eggs`],
    ["Trays", `${quantity} × ${TRAY_LABELS[traySize].toLowerCase()}`],
  ];

  return (
    <div className="rounded-2xl bg-white/70 p-5 ring-1 ring-ink/5 backdrop-blur-sm">
      <dl className="flex flex-col gap-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="text-right text-sm font-semibold text-ink">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex items-end justify-between border-t border-ink/10 pt-4">
        <span className="text-xs uppercase tracking-wide text-ink-soft">
          Total to pay on delivery
        </span>
        <span className="font-display text-3xl font-semibold text-farm">
          {formatINR(total)}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        No payment now — pay in cash or UPI when your eggs arrive. Change your
        tray or type up in the configurator and this updates instantly.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable labelled field                                                     */
/* -------------------------------------------------------------------------- */

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

// Shared input styling — warm, high-contrast, farm-green focus ring.
const inputClass =
  "w-full rounded-xl border border-ink/12 bg-white px-4 py-2.5 text-ink " +
  "placeholder:text-ink-soft/60 outline-none transition-colors " +
  "focus:border-farm focus:ring-2 focus:ring-farm/30";

/* -------------------------------------------------------------------------- */
/* Confirmation card (replaces the form on success)                            */
/* -------------------------------------------------------------------------- */

function Confirmation({
  booking,
  onReset,
}: {
  booking: BookingConfirmation;
  onReset: () => void;
}) {
  return (
    <div
      role="status"
      className="flex h-full flex-col justify-center rounded-3xl bg-white/80 p-7 text-center ring-1 ring-ink/5 sm:p-9"
    >
      {/* Success tick */}
      <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-farm text-cream">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <h3 className="font-display text-2xl font-semibold text-forest-deep">
        You&rsquo;re booked, {booking.customer_name.split(" ")[0]}!
      </h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        We&rsquo;ll have your eggs collected fresh and on the way for{" "}
        <span className="font-semibold text-ink">
          {formatDeliveryDate(booking.delivery_date)}
        </span>
        .
      </p>

      <dl className="mx-auto mt-6 w-full max-w-xs space-y-2 rounded-2xl bg-cream/70 p-4 text-left">
        <div className="flex justify-between">
          <dt className="text-sm text-ink-soft">Eggs</dt>
          <dd className="text-sm font-semibold text-ink">
            {PRODUCTS[booking.egg_type].name}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-sm text-ink-soft">Order</dt>
          <dd className="text-sm font-semibold text-ink">
            {booking.quantity} × {TRAY_LABELS[booking.tray_size]} (
            {booking.tray_size} eggs)
          </dd>
        </div>
        <div className="flex justify-between border-t border-ink/10 pt-2">
          <dt className="text-sm text-ink-soft">Total</dt>
          <dd className="font-display text-lg font-semibold text-farm">
            {formatINR(booking.total_price)}
          </dd>
        </div>
      </dl>

      <p className="mx-auto mt-5 max-w-sm text-xs leading-relaxed text-ink-soft">
        Need to change something? Call us at{" "}
        <a href={FARM.phoneHref} className="font-semibold text-farm underline">
          {FARM.phoneDisplay}
        </a>
        .
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mx-auto mt-6 text-sm font-semibold text-farm underline underline-offset-4 hover:text-forest-deep"
      >
        Book another tray
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Section                                                                     */
/* -------------------------------------------------------------------------- */

export default function Booking() {
  const eggType = useOrderStore((s) => s.eggType);
  const traySize = useOrderStore((s) => s.traySize);
  const quantity = useOrderStore((s) => s.quantity);

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setError(null);

    // Pull the typed values straight off the form; the store supplies the
    // product selection so the two can never drift out of sync.
    const form = event.currentTarget;
    const data = new FormData(form);

    const payload = {
      customer_name: String(data.get("customer_name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      delivery_date: String(data.get("delivery_date") ?? ""),
      address: String(data.get("address") ?? ""),
      notes: String(data.get("notes") ?? ""),
      egg_type: eggType,
      tray_size: traySize,
      quantity,
    };

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as
        | { ok: true; booking: BookingConfirmation }
        | { ok: false; error: string }
        | null;

      if (res.ok && json?.ok) {
        setConfirmation(json.booking);
        setStatus("idle");
        form.reset();
        return;
      }

      setError(
        (json && "error" in json && json.error) ||
          "Could not save your booking. Please try again."
      );
      setStatus("error");
    } catch {
      setError("Network problem — please check your connection and retry.");
      setStatus("error");
    }
  }

  const submitting = status === "submitting";

  return (
    <section
      id="book"
      className="relative overflow-hidden py-24 sm:py-32"
      style={{
        background:
          "linear-gradient(180deg, #fbf6e9 0%, #f4ecd8 60%, #efe7d4 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <Reveal>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-farm">
              Reserve your tray
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-3xl font-semibold leading-tight text-forest-deep sm:text-4xl lg:text-5xl">
              Book fresh eggs to your door
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              Tell us where and when. We collect at dawn and deliver the same
              day — you pay only when the eggs arrive.
            </p>
          </Reveal>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left — live tray preview + order summary */}
          <Reveal y={28}>
            <div className="flex flex-col gap-5">
              <div className="relative h-[300px] w-full overflow-hidden rounded-3xl bg-gradient-to-b from-forest/5 to-forest/10 ring-1 ring-ink/5 sm:h-[360px]">
                <TrayPreview />
                <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-xs font-medium text-ink-soft">
                  The exact tray you&rsquo;re booking
                </p>
              </div>
              <OrderSummary />
            </div>
          </Reveal>

          {/* Right — the form, or the confirmation once booked */}
          <Reveal delay={0.08} y={28}>
            {confirmation ? (
              <Confirmation
                booking={confirmation}
                onReset={() => setConfirmation(null)}
              />
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl bg-white/60 p-6 ring-1 ring-ink/5 backdrop-blur-sm sm:p-8"
              >
                <div className="flex flex-col gap-5">
                  <Field label="Your name" htmlFor="customer_name">
                    <input
                      id="customer_name"
                      name="customer_name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      placeholder="Lakshmi Rao"
                      className={inputClass}
                    />
                  </Field>

                  <Field
                    label="Phone number"
                    htmlFor="phone"
                    hint="We'll message you when the delivery is on its way."
                  >
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder={FARM.phoneDisplay}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Delivery date" htmlFor="delivery_date">
                    <input
                      id="delivery_date"
                      name="delivery_date"
                      type="date"
                      required
                      min={todayISO()}
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Delivery address" htmlFor="address">
                    <textarea
                      id="address"
                      name="address"
                      required
                      maxLength={400}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="House / flat, street, area, city, PIN"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>

                  <Field
                    label="Notes"
                    htmlFor="notes"
                    hint="Optional — gate code, landmark, preferred time."
                  >
                    <textarea
                      id="notes"
                      name="notes"
                      maxLength={500}
                      rows={2}
                      placeholder="Anything we should know?"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>
                </div>

                {/* Inline error (validation / server / network) */}
                {status === "error" && error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={[
                    "mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5",
                    "font-semibold text-forest-deep transition-all",
                    "bg-yolk hover:bg-sun hover:shadow-lg hover:shadow-yolk/25",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                  ].join(" ")}
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-forest-deep/40 border-t-forest-deep" />
                      Booking…
                    </>
                  ) : (
                    <>Confirm booking · {formatINR(totalPriceFor(eggType, traySize, quantity))}</>
                  )}
                </button>

                <p className="mt-3 text-center text-xs text-ink-soft">
                  By booking you agree to a friendly call to confirm details.
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
