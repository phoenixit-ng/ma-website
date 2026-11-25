/**
 * How much motion a device gets.
 * none: the visitor asked for reduced motion. Everything is static.
 * lite: phones and low-memory devices. Reveals only; no pinning, no smooth scrolling, a calmer sky.
 * full: the complete scroll choreography.
 */
export type MotionTier = "none" | "lite" | "full";

export const LITE_MAX_WIDTH = 767;

type Signals = { reducedMotion: boolean; width: number; deviceMemory: number | undefined };

export function resolveTier({ reducedMotion, width, deviceMemory }: Signals): MotionTier {
  if (reducedMotion) return "none";
  if (width <= LITE_MAX_WIDTH) return "lite";
  if (deviceMemory !== undefined && deviceMemory <= 4) return "lite";
  return "full";
}
