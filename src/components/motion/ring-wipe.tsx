import { cn } from "@/lib/cn";

const fills = {
  brand: "bg-brand",
  white: "bg-white",
  tint: "bg-tint",
} as const;

type RingWipeProps = {
  /** The colour of the scene the wipe leads into. */
  to: keyof typeof fills;
  /** Where the ring grows from, as percentages of the pinned section. */
  x?: string;
  y?: string;
  className?: string;
};

/**
 * A disc that a pinned scene scales up until it covers the screen, so the next scene's colour
 * arrives as a ring opening from one point. It rests at scale 0, so it is invisible until a
 * timeline drives it and whenever motion is off. Animate the element marked [data-ring-wipe].
 *
 * The outer span does the positioning with CSS translate; the inner one carries the transform
 * GSAP animates. Keeping them apart stops the two from fighting over the same property.
 */
export function RingWipe({ to, x = "50%", y = "50%", className }: RingWipeProps) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute z-30 size-[260vmax] -translate-x-1/2 -translate-y-1/2", className)}
      style={{ left: x, top: y }}
    >
      <span data-ring-wipe className={cn("block size-full rounded-full", fills[to])} style={{ transform: "scale(0)" }} />
    </span>
  );
}
