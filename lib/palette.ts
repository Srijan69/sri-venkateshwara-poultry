// lib/palette.ts
// ---------------------------------------------------------------------------
// Shared color constants for the procedural 3D scenes.
//
// Plain hex strings so they can be handed straight to three.js materials
// (which accept CSS color strings). Keeping them in one place makes the
// golden-hour mood consistent across the hero, configurator and tray preview.
// ---------------------------------------------------------------------------

export const PALETTE = {
  // Sky / atmosphere (golden hour)
  skyTop: "#f4a94e",
  skyHorizon: "#ffe6a3",
  sunGlow: "#fff2c4",

  // Ground & farm
  grass: "#6fa54e",
  grassDark: "#4d7c3a",
  soil: "#7c5a3a",
  path: "#c8ad7f",

  // Structures
  barnWall: "#c65b3c",
  barnRoof: "#7a3b28",
  wood: "#9c6b3f",
  fence: "#b98a55",
  silo: "#d9ccae",

  // Foliage
  leaf: "#5c8f3a",
  leafDark: "#3f6b2a",
  hay: "#e0b955",

  // Eggs / accents
  yolk: "#f5c542",
  sun: "#ffd23f",
  shellWhite: "#efe7d4",
  cream: "#fffdf5",
  amber: "#e6a23d",
} as const;

export type PaletteKey = keyof typeof PALETTE;
