"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SHAPES, shapePoints, type Shape } from "@/lib/motion/shapes";
import { useMotionTier } from "./use-motion-tier";

const BLUE = "#004396";
const GOLD = "#D99A00";
const DUST = "#9DBEF2";
const MORPH_MS = 1500;

type Target = { shape: Shape; cx: number; cy: number; scale: number };
const START: Target = { shape: "sphere", cx: 0.72, cy: 0.52, scale: 1 };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Reads a section's cloud settings. The -sm variants apply on narrow screens. */
function readTarget(section: HTMLElement): Target {
  const data = section.dataset;
  const narrow = window.innerWidth < 768;
  const pick = (wide: string | undefined, small: string | undefined, fallback: number) =>
    Number((narrow ? small ?? wide : wide) ?? fallback);
  return {
    shape: (SHAPES as readonly string[]).includes(data.shape ?? "") ? (data.shape as Shape) : "sphere",
    cx: pick(data.cx, data.cxSm, 0.5),
    cy: pick(data.cy, data.cySm, 0.5),
    scale: pick(data.scale, data.scaleSm, 1),
  };
}

/**
 * The fixed layer behind every page: slow dust and one particle cloud that re-forms into shapes
 * from the emblem. A section sets the shape with data-shape, data-cx, data-cy and data-scale.
 */
export function SkyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tier = useMotionTier();
  const pathname = usePathname();

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const count = tier === "full" ? 1400 : 420;
    // Full tier: the cloud turns continuously. Light tier: it moves only while re-forming, then rests.
    const continuous = tier === "full";
    const current = new Float32Array(shapePoints(START.shape, count));
    const from = new Float32Array(current);
    let to = shapePoints(START.shape, count);
    const view = { ...START };
    const viewFrom = { ...START };
    let viewTo = { ...START };
    let morphStart = -MORPH_MS * 2;

    const dust = Array.from({ length: tier === "full" ? 90 : 40 }, (_, i) => {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12543.123;
      return { x: a - Math.floor(a), y: b - Math.floor(b), depth: 0.4 + ((i * 7) % 10) / 10 };
    });

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      context.clearRect(0, 0, width, height);

      const scrollY = window.scrollY;
      context.fillStyle = DUST;
      for (const speck of dust) {
        const y = (((speck.y * height - scrollY * speck.depth * 0.06) % height) + height) % height;
        context.globalAlpha = 0.35 + speck.depth * 0.3;
        context.fillRect(speck.x * width, y, 1.6 * speck.depth, 1.6 * speck.depth);
      }

      const progress = Math.min(1, (performance.now() - morphStart) / MORPH_MS);
      const eased = easeInOut(progress);
      view.cx = viewFrom.cx + (viewTo.cx - viewFrom.cx) * eased;
      view.cy = viewFrom.cy + (viewTo.cy - viewFrom.cy) * eased;
      view.scale = viewFrom.scale + (viewTo.scale - viewFrom.scale) * eased;

      const spin = now * 0.00018;
      const cosSpin = Math.cos(spin);
      const sinSpin = Math.sin(spin);
      const cosTilt = Math.cos(0.38);
      const sinTilt = Math.sin(0.38);
      const radius = Math.min(width, height) * 0.36 * view.scale;
      const originX = width * view.cx;
      const originY = height * view.cy;

      for (let i = 0; i < count; i++) {
        const k = i * 3;
        const x0 = (current[k] = from[k] + (to[k] - from[k]) * eased);
        const y0 = (current[k + 1] = from[k + 1] + (to[k + 1] - from[k + 1]) * eased);
        const z0 = (current[k + 2] = from[k + 2] + (to[k + 2] - from[k + 2]) * eased);
        const x = x0 * cosSpin + z0 * sinSpin;
        const zSpun = -x0 * sinSpin + z0 * cosSpin;
        const y = y0 * cosTilt - zSpun * sinTilt;
        const z = y0 * sinTilt + zSpun * cosTilt;
        const perspective = 2.4 / (2.4 + z);
        const gold = i % 8 === 0;
        const size = (gold ? 2.3 : 1.7) * perspective;
        context.globalAlpha = Math.max(0.14, Math.min(0.85, 0.62 - z * 0.42));
        context.fillStyle = gold ? GOLD : BLUE;
        context.fillRect(originX + x * radius * perspective, originY + y * radius * perspective, size, size);
      }
      context.globalAlpha = 1;
    };

    const morphTo = (target: Target) => {
      if (target.shape === viewTo.shape && target.cx === viewTo.cx && target.cy === viewTo.cy && target.scale === viewTo.scale) return;
      from.set(current);
      to = shapePoints(target.shape, count);
      Object.assign(viewFrom, view);
      viewTo = target;
      morphStart = performance.now();
      if (tier === "none") {
        morphStart = -MORPH_MS * 2;
        draw(0);
      } else if (!continuous) {
        start();
      }
    };

    resize();
    const resizer = new ResizeObserver(() => {
      resize();
      if (tier === "none") draw(0);
    });
    resizer.observe(canvas);

    // A section takes over the cloud when it crosses the middle of the viewport.
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]"));
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) morphTo(readTarget(entry.target as HTMLElement));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((section) => watcher.observe(section));
    if (sections[0]) {
      const first = readTarget(sections[0]);
      Object.assign(view, first);
      Object.assign(viewFrom, first);
      viewTo = first;
      to = shapePoints(first.shape, count);
      from.set(to);
      current.set(to);
    }

    let frame = 0;
    const loop = (now: number) => {
      draw(continuous ? now : 0);
      if (continuous || now - morphStart < MORPH_MS) frame = requestAnimationFrame(loop);
    };
    function start() {
      cancelAnimationFrame(frame);
      if (tier === "none") draw(0);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    }
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
    document.addEventListener("visibilitychange", onVisibility);

    // Wait for an idle moment so the canvas never competes with the first paint.
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 300);

    return () => {
      cancelAnimationFrame(frame);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
      document.removeEventListener("visibilitychange", onVisibility);
      watcher.disconnect();
      resizer.disconnect();
    };
  }, [tier, pathname]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-(--z-sky) size-full" />;
}
