// GSAP is loaded on demand, after first paint, and only on devices that get scroll choreography.
type Loaded = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };

let pending: Promise<Loaded> | undefined;

export function loadGsap(): Promise<Loaded> {
  pending ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([core, plugin]) => {
    core.gsap.registerPlugin(plugin.ScrollTrigger);
    return { gsap: core.gsap, ScrollTrigger: plugin.ScrollTrigger };
  });
  return pending;
}

/** The site's easing, shared by GSAP tweens and CSS (see --ease-out-soft). */
export const EASE_OUT = "expo.out";
