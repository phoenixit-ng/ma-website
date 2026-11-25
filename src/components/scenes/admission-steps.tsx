"use client";

import Link from "next/link";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { useGsapScene } from "@/components/motion/use-gsap-scene";

export type Step = { title: string; text: string };

/**
 * How admission works, as an ordered list. On capable desktops the scene pins and a gold line
 * runs along the steps, lighting each marker and title in turn. Text is never dimmed, because
 * faded body text fails contrast. Elsewhere it is a plain list with every step lit.
 */
export function AdmissionSteps({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLElement>(null);
  const count = steps.length;

  useGsapScene(ref, ["full"], ({ gsap, root }) => {
    const select = gsap.utils.selector(root);
    const items = select("[data-step]");
    const light = (index: number) => items.forEach((item, i) => item.toggleAttribute("data-lit", i <= index));
    light(0);
    gsap.set(select("[data-step-line]"), { scaleX: 0, transformOrigin: "left center" });

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: `+=${count * 45}%`,
        pin: select("[data-pin]")[0],
        scrub: 0.6,
        onUpdate: (self) => light(Math.min(count - 1, Math.floor(self.progress * count))),
      },
    });
    timeline.to(select("[data-step-line]"), { scaleX: 1, duration: count }, 0);
  });

  return (
    <section
      ref={ref}
      data-scene="steps"
      data-shape="rings"
      data-cx="0.14"
      data-cy="0.8"
      data-scale="0.7"
      className="relative"
    >
      {/* The pin wraps this inner element. Pinning the section itself would move a node React owns. */}
      <div data-pin className="relative flex min-h-[100dvh] items-center py-28">
      <div className="wrap">
        <SectionHeading lead="How admission" accent="works" />

        <div className="relative mt-14">
          <span aria-hidden className="absolute inset-x-0 top-[9px] hidden h-0.5 rounded-full bg-blue-200 lg:block" />
          <span aria-hidden data-step-line className="absolute inset-x-0 top-[9px] hidden h-0.5 rounded-full bg-gold lg:block" />
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => (
              <li key={step.title} data-step data-lit="" className="group/step">
                <span
                  aria-hidden
                  className="block size-5 rounded-full border-[3px] border-blue-200 bg-white transition-colors duration-300 group-data-[lit]/step:border-gold group-data-[lit]/step:bg-gold"
                />
                <h3 className="type-title mt-5 text-ink transition-colors duration-300 group-data-[lit]/step:text-brand">{step.title}</h3>
                <p className="mt-2 max-w-[30ch] text-ink-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button href="/admissions#apply" size="lg" arrow>
            Apply now
          </Button>
          <Link href="/admissions" className="font-semibold text-brand underline-offset-4 hover:underline">
            Read the full admission process
          </Link>
        </div>
      </div>
      </div>
    </section>
  );
}
