"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { RingWipe } from "@/components/motion/ring-wipe";
import { useGsapScene } from "@/components/motion/use-gsap-scene";

const WINDOW_PHOTOS = [
  { stem: "campus-building-walkway", caption: "The main building and its garden walkway." },
  { stem: "computer-room", caption: "A computer room ready for the next class." },
  { stem: "basketball-court", caption: "Courts for basketball, volleyball and badminton." },
];

// The seal's rings: Manna Blue and gold, thinning as they move outward.
const RINGS = [
  { r: 122, stroke: "#004396", width: 2.4, opacity: 0.95 },
  { r: 150, stroke: "#E2AF0C", width: 2.2, opacity: 0.95 },
  { r: 186, stroke: "#004396", width: 1.5, opacity: 0.5 },
  { r: 226, stroke: "#E2AF0C", width: 1.4, opacity: 0.7 },
  { r: 264, stroke: "#004396", width: 1, opacity: 0.26 },
  { r: 296, stroke: "#E2AF0C", width: 0.9, opacity: 0.4 },
];

/**
 * Home hero. At rest it is a complete composition: headline, one line of context, two links, and
 * the seal's rings around a round window onto the campus. On capable desktops the section pins,
 * the rings widen, the window opens through three photos, and a ring wipes the page to blue.
 */
export function HeroRings() {
  const ref = useRef<HTMLElement>(null);

  useGsapScene(ref, ["full"], ({ gsap, root }) => {
    const select = gsap.utils.selector(root);
    const orb = select("[data-orb]")[0] as HTMLElement;
    const toCentre = () => root.clientWidth / 2 - (orb.offsetLeft + orb.offsetWidth / 2);

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: "+=300%", pin: select("[data-pin]")[0], scrub: 0.6, invalidateOnRefresh: true },
      })
      .to(select("[data-hero-copy]"), { autoAlpha: 0, y: -70, duration: 0.6, ease: "power1.in" }, 0.1)
      .to(orb, { x: toCentre, duration: 1.1, ease: "power2.inOut" }, 0.1)
      .to(select("[data-rings]"), { scale: 2.5, rotate: 55, duration: 3.1 }, 0)
      .to(select("[data-window]"), { scale: 1.7, duration: 1.3, ease: "power1.inOut" }, 0.1)
      .to(select("[data-cap='0']"), { autoAlpha: 1, y: 0, duration: 0.35 }, 0.75)
      .to(select("[data-cap='0']"), { autoAlpha: 0, duration: 0.25 }, 1.35)
      .to(select("[data-slide='1']"), { opacity: 1, duration: 0.45 }, 1.35)
      .to(select("[data-cap='1']"), { autoAlpha: 1, y: 0, duration: 0.35 }, 1.55)
      .to(select("[data-cap='1']"), { autoAlpha: 0, duration: 0.25 }, 2.1)
      .to(select("[data-slide='2']"), { opacity: 1, duration: 0.45 }, 2.1)
      .to(select("[data-cap='2']"), { autoAlpha: 1, y: 0, duration: 0.35 }, 2.3)
      .to(select("[data-cap='2']"), { autoAlpha: 0, duration: 0.25 }, 2.85)
      .to(select("[data-ring-wipe]"), { scale: 1, duration: 1.05, ease: "power2.in" }, 2.85);
  });

  return (
    <section
      ref={ref}
      data-scene="hero"
      data-shape="sphere"
      data-cx="0.72"
      data-cy="0.54"
      data-scale="1.3"
      data-cx-sm="0.5"
      data-cy-sm="0.7"
      data-scale-sm="1.15"
      className="relative"
    >
      {/* The pin wraps this inner element. Pinning the section itself would move a node React owns. */}
      <div data-pin className="relative overflow-hidden">
      <div className="wrap relative z-10 grid min-h-[100dvh] items-start gap-10 pt-[calc(var(--header-h)+1.5rem)] pb-12 md:h-[100dvh] md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-6 md:pt-(--header-h) md:pb-0">
        <div data-hero-copy className="max-w-[40rem]">
          <h1 className="type-hero hero-rise text-ink">
            Expanding <span className="hero-mark">minds</span>
          </h1>
          <p className="type-lead hero-fade mt-6 max-w-[34ch]" style={{ animationDelay: "120ms" }}>
            A Nigerian-British school in Sabo GRA, Kaduna, from Prep-class to SS 3.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3" style={{ animationDelay: "220ms" }}>
            <Button href="/contact#visit" size="lg" arrow>
              Book a visit
            </Button>
            <Button href="/admissions#apply" variant="ghost" size="lg">
              Apply now
            </Button>
          </div>
        </div>

        <div data-orb className="relative mx-auto aspect-square w-[min(84vw,60vh,580px)]">
          <svg data-rings aria-hidden viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible">
            {RINGS.map((ring, index) => (
              <circle
                key={ring.r}
                className="hero-draw"
                cx="300"
                cy="300"
                r={ring.r}
                fill="none"
                stroke={ring.stroke}
                strokeWidth={ring.width}
                opacity={ring.opacity}
                pathLength={1}
                style={{ animationDelay: `${index * 90}ms` }}
              />
            ))}
          </svg>
          <div className="absolute inset-[28%]">
            <div data-window className="relative size-full overflow-hidden rounded-full border-[3px] border-gold bg-tint shadow-glow">
              {WINDOW_PHOTOS.map((photo, index) => (
                <div key={photo.stem} data-slide={index} className="absolute inset-0" style={index ? { opacity: 0 } : undefined}>
                  <Photo
                    stem={photo.stem}
                    sizes="(min-width: 768px) 400px, 60vw"
                    priority={index === 0}
                    alt={index === 0 ? undefined : ""}
                    className="size-full"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {WINDOW_PHOTOS.map((photo, index) => (
        <p
          key={photo.stem}
          aria-hidden
          data-cap={index}
          className="type-title pointer-events-none absolute bottom-[9vh] left-[max(1.25rem,4vw)] z-20 max-w-[18ch] text-ink"
          style={{ opacity: 0, visibility: "hidden", transform: "translateY(18px)" }}
        >
          {photo.caption}
        </p>
      ))}

      <RingWipe to="brand" x="50%" y="52%" />
      </div>
    </section>
  );
}
