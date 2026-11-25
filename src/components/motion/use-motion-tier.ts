"use client";

import { useSyncExternalStore } from "react";
import { LITE_MAX_WIDTH, resolveTier, type MotionTier } from "@/lib/motion/tier";

const REDUCED = "(prefers-reduced-motion: reduce)";
const NARROW = `(max-width: ${LITE_MAX_WIDTH}px)`;

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(REDUCED), window.matchMedia(NARROW)];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function snapshot(): MotionTier {
  return resolveTier({
    reducedMotion: window.matchMedia(REDUCED).matches,
    width: window.innerWidth,
    deviceMemory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  });
}

/** "none" on the server and until hydration, so every scene starts from its static state. */
export function useMotionTier(): MotionTier {
  return useSyncExternalStore(subscribe, snapshot, () => "none");
}
