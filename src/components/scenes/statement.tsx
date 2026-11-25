"use client";

import { useRef } from "react";
import { RingWipe } from "@/components/motion/ring-wipe";
import { useGsapScene } from "@/components/motion/use-gsap-scene";
import { WordFill } from "@/components/motion/word-fill";

const SENTENCE =
  "From a child's first classroom to their final examinations, one school walks the whole way with your family.";

/**
 * The one colour block on the page: Manna Blue, arriving through the hero's ring wipe. The
 * sentence fills in word by word. On desktop the scene pins while it fills, then a ring opens
 * from the bottom edge and returns the page to white.
 */
export function Statement() {
  const ref = useRef<HTMLElement>(null);

  const tier = useGsapScene(ref, ["full"], ({ gsap, root }) => {
    const select = gsap.utils.selector(root);
    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "+=190%", pin: select("[data-pin]")[0], scrub: 0.6 },
      })
      .fromTo(select("[data-word]"), { opacity: 0.22 }, { opacity: 1, stagger: 0.08, duration: 0.3 }, 0)
      .to(select("[data-ring-wipe]"), { scale: 1, duration: 1.1, ease: "power2.in" }, ">0.25");
  });

  return (
    <section
      ref={ref}
      data-scene="statement"
      className="relative z-10"
    >
      {/* The pin wraps this inner element. Pinning the section itself would move a node React owns. */}
      <div data-pin className="relative z-10 min-h-[100dvh] overflow-hidden bg-brand pt-[max(7rem,20vh)] pb-24 text-white">
      <div className="wrap">
        <h2 className="type-caps">
          Nigerian roots <span className="block text-gold">British standards</span>
        </h2>
        <WordFill
          text={SENTENCE}
          manual={tier === "full"}
          className="mt-10 max-w-[24ch] font-display text-[clamp(1.6rem,1rem+2.6vw,3.25rem)] leading-[1.14] font-medium"
        />
      </div>
      <RingWipe to="white" x="50%" y="100%" />
      </div>
    </section>
  );
}
