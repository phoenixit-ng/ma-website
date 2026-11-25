"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { loadGsap } from "@/lib/motion/gsap";
import { useMotionTier } from "./use-motion-tier";

type WordFillProps = {
  text: string;
  as?: "p" | "h2";
  className?: string;
  /** When set, the fill is driven by a parent timeline instead of this element's own scroll position. */
  manual?: boolean;
};

/**
 * A sentence that fills from pale to full strength word by word as it is scrolled through.
 * The words are ordinary inline text with real spaces, so it reads normally to assistive
 * technology and with JavaScript off.
 */
export function WordFill({ text, as: Tag = "p", className, manual }: WordFillProps) {
  const ref = useRef<HTMLElement>(null);
  const tier = useMotionTier();
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const node = ref.current;
    // Desktop only: phones show the sentence at full strength and never load the animation library.
    if (!node || tier !== "full" || manual) return;
    let revert = () => {};
    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const context = gsap.context(() => {
        gsap.fromTo(
          node.querySelectorAll("[data-word]"),
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: node, start: "top 78%", end: "bottom 55%", scrub: true },
          },
        );
      }, node);
      revert = () => context.revert();
    });
    return () => {
      cancelled = true;
      revert();
    };
  }, [tier, manual, text]);

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {words.map((word, index) => (
        <span key={index}>
          <span data-word>{word}</span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
