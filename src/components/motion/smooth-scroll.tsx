"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { loadGsap } from "@/lib/motion/gsap";
import { useMotionTier } from "./use-motion-tier";

/** Lenis smooth scrolling, desktop only, driven by GSAP's ticker so ScrollTrigger stays in step. */
export function SmoothScroll() {
  const tier = useMotionTier();
  const pathname = usePathname();

  useEffect(() => {
    if (tier !== "full") return;
    let cancelled = false;
    let cleanup = () => {};

    Promise.all([import("lenis"), loadGsap()]).then(([{ default: Lenis }, { gsap, ScrollTrigger }]) => {
      if (cancelled) return;
      const lenis = new Lenis({ lerp: 0.1, anchors: true });
      const onTick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [tier]);

  // Pinned scenes change the page height; measure again once fonts and images have settled.
  useEffect(() => {
    if (tier !== "full") return;
    let cancelled = false;
    const refresh = () => loadGsap().then(({ ScrollTrigger }) => !cancelled && ScrollTrigger.refresh());
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
    };
  }, [tier, pathname]);

  return null;
}
