// lib/products.ts
// ---------------------------------------------------------------------------
// Single source of truth for egg products and pricing.
//
// Both the browser UI and the server-side /api/bookings route import from
// this file, so the price a customer is quoted is exactly the price the
// server validates against. The client is never trusted for money.
// ---------------------------------------------------------------------------

export type EggType = "white" | "country" | "organic";
export type TraySize = 6 | 12 | 30;

export interface EggProduct {
  id: EggType;
  name: string;
  /** Short one-line pitch shown under the name. */
  tagline: string;
  /** Longer sentence used in the freshness / configurator copy. */
  blurb: string;
  /** Hex color for the procedural 3D eggshell. */
  shellColor: string;
  /** Hex color for the yolk shown in the crack-reveal. */
  yolkColor: string;
  /** Per-tray price in whole rupees, keyed by tray size. */
  prices: Record<TraySize, number>;
}

/** Ordered list of tray sizes offered. */
export const TRAY_SIZES: readonly TraySize[] = [6, 12, 30] as const;

/** Human labels for tray sizes. */
export const TRAY_LABELS: Record<TraySize, string> = {
  6: "Half dozen",
  12: "Dozen",
  30: "Full tray",
};

// Prices are taken directly from the approved design spec.
export const PRODUCTS: Record<EggType, EggProduct> = {
  white: {
    id: "white",
    name: "Farm White",
    tagline: "Clean shell, mild flavour — the everyday favourite.",
    blurb:
      "Our classic white eggs from healthy, well-fed hens. Consistent, mild and perfect for daily cooking and baking.",
    shellColor: "#efe7d4",
    yolkColor: "#f7c948",
    prices: { 6: 42, 12: 78, 30: 185 },
  },
  country: {
    id: "country",
    name: "Country / Nati",
    tagline: "Free-roaming hens, deep-gold yolks, rustic taste.",
    blurb:
      "Traditional nati eggs from free-roaming country hens. Smaller shells, deeper golden yolks and a richer, homely flavour.",
    shellColor: "#b9764a",
    yolkColor: "#e8a72e",
    prices: { 6: 66, 12: 126, 30: 300 },
  },
  organic: {
    id: "organic",
    name: "Organic",
    tagline: "Certified organic feed, richest yolk, cleanest raise.",
    blurb:
      "Raised on certified organic feed with no antibiotics. The cleanest raise we offer, with the richest, most vivid yolks.",
    shellColor: "#d79a5b",
    yolkColor: "#e69412",
    prices: { 6: 90, 12: 174, 30: 420 },
  },
};

/** Products in display order. */
export const PRODUCT_LIST: readonly EggProduct[] = [
  PRODUCTS.white,
  PRODUCTS.country,
  PRODUCTS.organic,
];

/** Unit price (per tray) for a given egg type + tray size, in rupees. */
export function unitPriceFor(type: EggType, tray: TraySize): number {
  return PRODUCTS[type].prices[tray];
}

/** Total price for `quantity` trays of the given type + size, in rupees. */
export function totalPriceFor(
  type: EggType,
  tray: TraySize,
  quantity: number
): number {
  return unitPriceFor(type, tray) * quantity;
}

/** Format a whole-rupee amount as ₹1,234 using Indian digit grouping. */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// --- Validators used by the API route to reject tampered input ---------------

export function isEggType(value: unknown): value is EggType {
  return value === "white" || value === "country" || value === "organic";
}

export function isTraySize(value: unknown): value is TraySize {
  return value === 6 || value === 12 || value === 30;
}
