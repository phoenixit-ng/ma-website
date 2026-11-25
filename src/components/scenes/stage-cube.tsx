"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { useGsapScene } from "@/components/motion/use-gsap-scene";
import type { Stage } from "@/lib/content/types";

type StageSummary = Pick<Stage, "slug" | "name" | "heading" | "summary" | "photo" | "years">;

const linkClass =
  "group/link mt-7 inline-flex items-center gap-2 rounded-full font-semibold text-brand underline-offset-4 hover:underline";

function StageLink({ stage }: { stage: StageSummary }) {
  return (
    <Link href={`/academics/${stage.slug}`} className={linkClass}>
      Explore {stage.name}
      <ArrowRightIcon aria-hidden weight="bold" className="transition-transform duration-200 ease-soft group-hover/link:translate-x-1" />
    </Link>
  );
}

/**
 * The four school stages. On capable desktops the scene pins and a cube turns one photo face per
 * stage while the text changes beside it; the buttons under the text jump to a stage, which is
 * also the keyboard route through the scene. Elsewhere the stages are a row of cards to swipe.
 */
export function StageCube({ stages }: { stages: StageSummary[] }) {
  const ref = useRef<HTMLElement>(null);
  const jump = useRef<(index: number) => void>(() => {});
  const count = stages.length;

  const tier = useGsapScene(ref, ["full"], ({ gsap, ScrollTrigger, root }) => {
    const select = gsap.utils.selector(root);
    const copies = select("[data-stage-copy]");
    const buttons = select("[data-stage-button]");

    const show = (index: number) => {
      copies.forEach((copy, i) => copy.toggleAttribute("data-active", i === index));
      buttons.forEach((button, i) => {
        button.toggleAttribute("data-active", i <= index);
        if (i === index) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
    };

    const tween = gsap.to(select("[data-cube]"), {
      rotationY: -90 * (count - 1),
      ease: "none",
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: `+=${count * 90}%`,
        pin: select("[data-pin]")[0],
        scrub: 0.6,
        // Each stage owns an equal share of the scroll, switching as its face comes round.
        onUpdate: (self) => show(Math.min(count - 1, Math.round(self.progress * (count - 1)))),
      },
    });

    jump.current = (index) => {
      const trigger = tween.scrollTrigger as InstanceType<typeof ScrollTrigger>;
      const top = trigger.start + ((trigger.end - trigger.start) * index) / (count - 1);
      window.scrollTo({ top: Math.round(top) + 1 });
      show(index);
    };
  });

  if (tier !== "full") {
    return (
      <section ref={ref} data-scene="stages" data-shape="cube" data-cx="0.5" data-cy="0.2" data-scale="0.9" className="relative py-24">
        <div className="wrap">
          <SectionHeading lead="One school" accent="Four stages" />
        </div>
        <ul className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(20px,4vw,56px)] pb-4 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible">
          {stages.map((stage, index) => (
            <Reveal as="li" key={stage.slug} order={index} className="w-[78vw] max-w-sm shrink-0 snap-start lg:w-auto lg:max-w-none">
              <div className="overflow-hidden rounded-3xl shadow-glow">
                <Photo stem={stage.photo} sizes="(min-width: 1024px) 24vw, 78vw" className="aspect-[4/5]" />
              </div>
              <h3 className="type-title mt-5 text-ink">{stage.name}</h3>
              <p className="mt-1 text-[0.9375rem] font-semibold text-brand">{stage.years}</p>
              <p className="mt-3 text-ink-soft">{stage.summary}</p>
              <StageLink stage={stage} />
            </Reveal>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      ref={ref}
      data-scene="stages"
      data-shape="star"
      data-cx="0.7"
      data-cy="0.52"
      data-scale="1.15"
      className="relative"
    >
      {/* The pin wraps this inner element. Pinning the section itself would move a node React owns. */}
      <div data-pin className="relative h-[100dvh] overflow-hidden">
      <h2 className="sr-only">One school, four stages</h2>
      <div className="wrap grid h-full grid-cols-[1.1fr_0.9fr] items-center gap-[4vw] pt-(--header-h)">
        <div>
          <div className="relative h-[min(24rem,52vh)]">
            {stages.map((stage, index) => (
              <div
                key={stage.slug}
                data-stage-copy
                data-active={index === 0 ? "" : undefined}
                className="invisible absolute inset-x-0 top-0 translate-y-6 opacity-0 transition-[opacity,translate,visibility] duration-500 ease-soft data-[active]:visible data-[active]:translate-y-0 data-[active]:opacity-100"
              >
                <h3 className="type-caps text-ink">
                  {stage.heading[0]}{" "}
                  <span className="block text-brand">{stage.heading[1]}</span>
                </h3>
                <p className="type-lead mt-5 max-w-[32ch]">{stage.summary}</p>
                <StageLink stage={stage} />
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            {stages.map((stage, index) => (
              <button
                key={stage.slug}
                type="button"
                data-stage-button
                data-active={index === 0 ? "" : undefined}
                aria-current={index === 0 ? "step" : undefined}
                aria-label={`Show ${stage.name}`}
                onClick={() => jump.current(index)}
                className="group/tick h-11 w-14 rounded-md"
              >
                <span className="block h-1 rounded-full bg-blue-200 transition-colors duration-300 group-hover/tick:bg-brand group-data-[active]/tick:bg-gold" />
              </button>
            ))}
          </div>
        </div>

        <div aria-hidden className="grid place-items-center" style={{ perspective: "1500px" }}>
          <div
            data-cube
            className="relative size-[min(46vmin,430px)]"
            style={{ transformStyle: "preserve-3d", transform: "rotateX(-9deg) rotateY(0deg)" }}
          >
            {stages.map((stage, index) => (
              <div
                key={stage.slug}
                className="absolute inset-0 overflow-hidden rounded-2xl border-[3px] border-gold bg-tint shadow-glow"
                style={{
                  backfaceVisibility: "hidden",
                  transform: `rotateY(${index * 90}deg) translateZ(calc(min(46vmin, 430px) / 2))`,
                }}
              >
                <Photo stem={stage.photo} sizes="430px" alt="" className="size-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
