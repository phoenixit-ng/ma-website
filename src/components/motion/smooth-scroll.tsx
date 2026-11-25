"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/motion/gsap";
import { useMotionTier } from "./use-motion-tier";

/** Lenis smooth scrolling, desktop only, driven by GSAP's ticker so ScrollTrigger stays in step. */
export function SmoothScroll() {
  const tier = useMotionTier();
  const pathname = usePathname();
  const engine = useRef<{ scrollTo: (target: number, options: { immediate: boolean; force: boolean }) => void } | null>(null);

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
      engine.current = lenis;
      cleanup = () => {
        engine.current = null;
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [tier]);

  // A page reached by a link starts at the top. The smooth-scroll engine remembers its own position,
  // so it has to be told. Back, forward and the first load are left alone: there the browser restores
  // the visitor's place, and the engine picks that position up from the scroll event.
  const firstLoad = useRef(true);
  const history = useRef(false);
  useEffect(() => {
    const onPop = () => {
      history.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    if (history.current) {
      history.current = false;
      return;
    }
    if (window.location.hash) return;
    engine.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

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
