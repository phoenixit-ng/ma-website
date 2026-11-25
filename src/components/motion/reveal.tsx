import type { CSSProperties, ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

type RevealProps = {
  as?: ElementType;
  /** up: rise and fade. clip: unmask from the bottom edge (for media). fade: opacity only. */
  kind?: "up" | "clip" | "fade";
  /** Stagger position within a group; each step adds 70 ms. */
  order?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * Marks content to ease in when it enters the viewport. The hidden state only applies once
 * JavaScript has run (html.js) and motion is allowed, so the content is always in the page.
 * RevealObserver, mounted once in the layout, flips data-revealed.
 */
export function Reveal({ as: Tag = "div", kind = "up", order = 0, className, style, children }: RevealProps) {
  return (
    <Tag data-reveal={kind} className={cn(className)} style={{ ...style, "--reveal-delay": `${order * 70}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}
