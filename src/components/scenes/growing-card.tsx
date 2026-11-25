"use client";

import { useRef } from "react";
import { getPhoto, Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { useGsapScene } from "@/components/motion/use-gsap-scene";

export type GrowingCardItem = { stem: string; label: string };

/**
 * A card that grows from small to nearly full screen, steps through its photos, then shrinks away.
 * The photos are only about 1,072 px wide, so each one sits at its real size over a blurred,
 * lightened copy of itself that fills the rest of the card.
 *
 * Without the full motion tier the same photos are a plain stack of figures.
 */
export function GrowingCard({ items }: { items: GrowingCardItem[] }) {
  const ref = useRef<HTMLElement>(null);

  const tier = useGsapScene(ref, ["full"], ({ gsap, root }) => {
    const select = gsap.utils.selector(root);
    const frame = select("[data-frame]");
    const slides = select("[data-card-slide]");
    gsap.set(frame, { scale: 0.34 });

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: `+=${items.length * 115 + 60}%`, pin: select("[data-pin]")[0], scrub: 0.7 },
    });
    timeline.to(frame, { scale: 1, duration: 1.1, ease: "power1.inOut" }, 0);
    slides.slice(1).forEach((slide, index) => {
      timeline.to(slide, { opacity: 1, duration: 0.5 }, 1.7 + index * 0.95);
    });
    const end = 1.7 + (slides.length - 1) * 0.95 + 0.4;
    timeline.to(frame, { scale: 0.34, yPercent: -38, duration: 1, ease: "power1.inOut" }, end);
  });

  if (tier !== "full") {
    return (
      <section ref={ref} data-scene="growing-card" data-shape="sphere" data-cx="0.5" data-cy="0.5" data-scale="0.6" className="relative py-24">
        <div className="wrap">
          <h2 className="sr-only">The school in pictures</h2>
          <ul className="mx-auto flex max-w-[1072px] flex-col gap-14">
            {items.map((item) => (
              <li key={item.stem}>
                <figure>
                  <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow">
                    <Photo stem={item.stem} sizes="(min-width: 1112px) 1072px, 92vw" className="aspect-[3/2]" />
                  </Reveal>
                  <figcaption className="type-caps-sm mt-5 text-ink">{item.label}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      data-scene="growing-card"
      data-shape="sphere"
      data-cx="0.5"
      data-cy="0.5"
      data-scale="0.6"
      className="relative"
    >
      {/* The pin wraps this inner element. Pinning the section itself would move a node React owns. */}
      <div data-pin className="relative grid h-[100dvh] place-items-center overflow-hidden">
      <h2 className="sr-only">The school in pictures</h2>
      <div
        data-frame
        className="relative mt-(--header-h) h-[calc(100dvh-var(--header-h)-3rem)] w-[94vw] max-w-[1560px] overflow-hidden rounded-3xl border border-glass-border bg-tint shadow-glow"
      >
        {items.map((item, index) => {
          const photo = getPhoto(item.stem);
          return (
            <figure key={item.stem} data-card-slide className="absolute inset-0 m-0" style={index ? { opacity: 0 } : undefined}>
              <img
                src={photo.webp400 ?? photo.src}
                alt=""
                aria-hidden
                loading="lazy"
                className="absolute inset-0 size-full scale-125 object-cover blur-3xl"
              />
              <div className="absolute inset-0 bg-white/50" />
              <div className="absolute inset-0 grid place-items-center p-[4%]">
                {/* As wide as the photo's real size and the screen height allow, never wider. */}
                <div className="w-[min(100%,1072px,calc((100dvh-var(--header-h)-14rem)*1.5))]">
                  <div className="overflow-hidden rounded-2xl shadow-xl">
                    <Photo stem={item.stem} sizes="(min-width: 1112px) 1072px, 88vw" className="aspect-[3/2]" />
                  </div>
                  <figcaption className="type-caps-sm mt-5 shrink-0 text-ink">{item.label}</figcaption>
                </div>
              </div>
            </figure>
          );
        })}
      </div>
      </div>
    </section>
  );
}
