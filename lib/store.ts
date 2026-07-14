// lib/store.ts
// ---------------------------------------------------------------------------
// Global order state (Zustand).
//
// Shared between the 3D configurator, the tray preview and the booking form
// so a selection made in one place is reflected everywhere. Zustand is used
// (rather than React context) because it updates cleanly from inside the
// react-three-fiber render loop without forcing Canvas re-mounts.
// ---------------------------------------------------------------------------

"use client";

import { create } from "zustand";
import {
  type EggType,
  type TraySize,
  totalPriceFor,
  unitPriceFor,
} from "./products";

/** Maximum trays orderable in a single online booking. */
export const MAX_QUANTITY = 50;

function clampQuantity(q: number): number {
  if (Number.isNaN(q)) return 1;
  return Math.max(1, Math.min(MAX_QUANTITY, Math.floor(q)));
}

interface OrderState {
  eggType: EggType;
  traySize: TraySize;
  quantity: number;

  setEggType: (type: EggType) => void;
  setTraySize: (size: TraySize) => void;
  setQuantity: (quantity: number) => void;
  increment: () => void;
  decrement: () => void;

  /** Price of a single tray for the current selection (₹). */
  unitPrice: () => number;
  /** Price of the full order for the current selection (₹). */
  totalPrice: () => number;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  eggType: "white",
  traySize: 12,
  quantity: 1,

  setEggType: (eggType) => set({ eggType }),
  setTraySize: (traySize) => set({ traySize }),
  setQuantity: (quantity) => set({ quantity: clampQuantity(quantity) }),
  increment: () => set((s) => ({ quantity: clampQuantity(s.quantity + 1) })),
  decrement: () => set((s) => ({ quantity: clampQuantity(s.quantity - 1) })),

  unitPrice: () => unitPriceFor(get().eggType, get().traySize),
  totalPrice: () =>
    totalPriceFor(get().eggType, get().traySize, get().quantity),
}));
