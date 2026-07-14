// app/api/bookings/route.ts
// ---------------------------------------------------------------------------
// POST /api/bookings — the single write endpoint for the whole site.
//
// Security posture (deliberate):
//   • Runs with the PUBLIC anon key only. Supabase RLS on public.bookings is
//     INSERT-only for the anon role, so this key cannot read anyone's data.
//   • The client-submitted price is IGNORED. The total is recomputed here from
//     lib/products.ts — the same source the UI quotes from — so a tampered
//     request can never change what is charged.
//   • Every field is validated and sanitised before it touches the database.
//
// Route Handlers are uncached for POST by default in Next 16, and this handler
// only reads the request body (no cookies()/headers()), so nothing special is
// needed to keep it dynamic.
// ---------------------------------------------------------------------------

import { createSupabaseClient } from "@/lib/supabase";
import {
  isEggType,
  isTraySize,
  totalPriceFor,
  type EggType,
  type TraySize,
} from "@/lib/products";
import { MAX_QUANTITY } from "@/lib/store";

/** Shape we persist. Mirrors the columns on public.bookings. */
interface BookingRow {
  customer_name: string;
  phone: string;
  delivery_date: string;
  address: string;
  egg_type: EggType;
  tray_size: TraySize;
  quantity: number;
  total_price: number;
  notes: string | null;
}

// --- Small validation helpers ------------------------------------------------

function asTrimmedString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > max) return null;
  return trimmed;
}

/** Accept common phone punctuation but require 10–15 actual digits. */
function validatePhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return trimmed.slice(0, 20);
}

/** Require a real YYYY-MM-DD that is today or later (no back-dating). */
function validateDeliveryDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date.getTime() < today.getTime()) return null;

  return value;
}

function validateQuantity(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(n) || n < 1 || n > MAX_QUANTITY) return null;
  return n;
}

// --- Handler -----------------------------------------------------------------

function badRequest(message: string) {
  return Response.json({ ok: false, error: message }, { status: 400 });
}

export async function POST(request: Request) {
  // 1. Parse body — malformed JSON is a client error, not a crash.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid request body.");
  }
  if (typeof body !== "object" || body === null) {
    return badRequest("Invalid request body.");
  }
  const input = body as Record<string, unknown>;

  // 2. Validate every field independently, collecting sanitised values.
  const customer_name = asTrimmedString(input.customer_name, 120);
  if (!customer_name) return badRequest("Please enter your name.");

  const phone = validatePhone(input.phone);
  if (!phone) return badRequest("Please enter a valid phone number.");

  const delivery_date = validateDeliveryDate(input.delivery_date);
  if (!delivery_date) return badRequest("Please choose a valid delivery date.");

  const address = asTrimmedString(input.address, 400);
  if (!address) return badRequest("Please enter a delivery address.");

  if (!isEggType(input.egg_type)) return badRequest("Unknown egg type.");
  const egg_type = input.egg_type;

  if (!isTraySize(input.tray_size)) return badRequest("Unknown tray size.");
  const tray_size = input.tray_size;

  const quantity = validateQuantity(input.quantity);
  if (quantity === null) return badRequest("Invalid quantity.");

  // notes is optional; keep it null rather than an empty string.
  let notes: string | null = null;
  if (typeof input.notes === "string" && input.notes.trim().length > 0) {
    notes = input.notes.trim().slice(0, 500);
  }

  // 3. Recompute the price from the trusted source. The client number is
  //    never read here, so it can never influence what we store.
  const total_price = totalPriceFor(egg_type, tray_size, quantity);

  const row: BookingRow = {
    customer_name,
    phone,
    delivery_date,
    address,
    egg_type,
    tray_size,
    quantity,
    total_price,
    notes,
  };

  // 4. Insert. No .select() chained → PostgREST returns minimal, so we don't
  //    depend on any SELECT policy (anon is INSERT-only by design).
  const supabase = createSupabaseClient();
  const { error } = await supabase.from("bookings").insert(row);

  if (error) {
    // Log server-side for debugging; return a generic message to the client.
    console.error("[bookings] insert failed:", error.message);
    return Response.json(
      { ok: false, error: "Could not save your booking. Please try again." },
      { status: 500 }
    );
  }

  // 5. Echo back a server-authoritative summary for the confirmation card.
  return Response.json(
    {
      ok: true,
      booking: {
        customer_name,
        delivery_date,
        egg_type,
        tray_size,
        quantity,
        total_price,
      },
    },
    { status: 201 }
  );
}
