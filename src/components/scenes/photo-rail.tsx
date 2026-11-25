"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

export type RailItem = { stem: string; title: string; note: string };

const arrowClass =
  "grid size-12 place-items-center rounded-full border border-glass-border bg-glass text-ink backdrop-blur-md " +
  "transition-[transform,background-color,color] duration-150 ease-soft hover:bg-brand hover:text-white active:scale-[0.95]";

/** A sideways strip of photos: a native scroller with snap points, arrow buttons and arrow keys. */
export function PhotoRail({ items }: { items: RailItem[] }) {
  const rail = useRef<HTMLUListElement>(null);

  const step = (direction: 1 | -1) => {
    const node = rail.current;
    if (!node) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * Math.min(node.clientWidth * 0.8, 460), behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section data-scene="rail" data-shape="rings" data-cx="0.86" data-cy="0.24" data-scale="0.75" className="relative py-28">
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <SectionHeading lead="Inside" accent="the school" />
        <div className="flex gap-2.5">
          <button type="button" aria-label="Previous photos" onClick={() => step(-1)} className={arrowClass}>
            <ArrowLeftIcon aria-hidden size={20} weight="bold" />
          </button>
          <button type="button" aria-label="Next photos" onClick={() => step(1)} className={arrowClass}>
            <ArrowRightIcon aria-hidden size={20} weight="bold" />
          </button>
        </div>
      </div>

      <ul
        ref={rail}
        data-rail
        tabIndex={0}
        aria-label="Photos of the school"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
        className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-[clamp(20px,4vw,56px)] px-[clamp(20px,4vw,56px)] pb-6 [scrollbar-width:none]"
      >
        {items.map((item, index) => (
          <Reveal as="li" key={item.stem} order={Math.min(index, 4)} className="w-[min(78vw,400px)] shrink-0 snap-start">
            <figure className="group/card">
              <div className="overflow-hidden rounded-3xl shadow-glow">
                <Photo
                  stem={item.stem}
                  sizes="(min-width: 640px) 400px, 78vw"
                  className="aspect-[3/4]"
                  imgClassName="transition-transform duration-700 ease-soft group-hover/card:scale-[1.05]"
                />
              </div>
              <figcaption className="mt-4">
                <span className="type-title block text-[1.25rem] text-ink">{item.title}</span>
                <span className="mt-1 block text-ink-soft">{item.note}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>

      <div className="wrap mt-6">
        <Link href="/facilities" className="inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
          See all facilities
          <ArrowRightIcon aria-hidden weight="bold" />
        </Link>
      </div>
    </section>
  );
}
