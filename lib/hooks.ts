// lib/hooks.ts
// ---------------------------------------------------------------------------
// Small client-side media-query hooks.
//
// Both start `false` on the server and the first client render (so markup
// matches and hydration stays clean), then update on mount.
// ---------------------------------------------------------------------------

"use client";

import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  // Subscribe to the media query through useSyncExternalStore: it reads the
  // live value on the client, always returns `false` on the server, and never
  // calls setState inside an effect (so no cascading-render lint warning).
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query]
  );

  // Server snapshot: match the first client render so hydration stays clean.
  const getServerSnapshot = () => false;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** True on phone-width viewports — used to dial down 3D quality. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}

/** True when the user has asked the OS to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
