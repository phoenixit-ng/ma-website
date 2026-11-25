"use client";

import { useEffect, useRef, type RefObject } from "react";
import { loadGsap } from "@/lib/motion/gsap";
import type { MotionTier } from "@/lib/motion/tier";
import { useMotionTier } from "./use-motion-tier";

type Tools = Awaited<ReturnType<typeof loadGsap>> & { root: HTMLElement; tier: MotionTier };

/**
 * Runs a GSAP setup for a scene on the given motion tiers, scoped to the scene's root element,
 * and reverts everything it created when the tier changes or the scene unmounts.
 */
export function useGsapScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  tiers: MotionTier[],
  setup: (tools: Tools) => void,
): MotionTier {
  const tier = useMotionTier();
  const latest = useRef(setup);
  latest.current = setup;
  const active = tiers.includes(tier);

  useEffect(() => {
    const root = ref.current;
    if (!root || !active) return;
    let cancelled = false;
    let revert = () => {};
    loadGsap().then((loaded) => {
      if (cancelled) return;
      const context = loaded.gsap.context(() => latest.current({ ...loaded, root, tier }), root);
      loaded.ScrollTrigger.refresh();
      revert = () => context.revert();
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, [ref, tier, active]);

  return tier;
}
