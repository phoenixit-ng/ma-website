import type { ReactNode } from "react";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { JsonLd } from "@/components/site/json-ld";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";
import type { Faq } from "@/lib/content/types";
import { faqLd } from "@/lib/seo/jsonld";

/** A page section with the standard vertical rhythm. `tint` adds the pale blue band. */
export function Block({ id, tint, className, children }: { id?: string; tint?: boolean; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("relative py-[clamp(3.5rem,8vw,7rem)]", tint && "bg-tint", className)}>
      <div className="wrap">{children}</div>
    </section>
  );
}

/** Running text with a heading: left-aligned, at a comfortable reading width. */
export function Prose({ title, text, list, className }: { title: string; text: string[]; list?: string[]; className?: string }) {
  return (
    <Reveal className={cn("max-w-[68ch]", className)}>
      <h2 className="type-caps-sm text-ink">{title}</h2>
      {text.map((paragraph) => (
        <p key={paragraph} className="mt-5 text-[1.125rem] leading-[1.65] text-ink-soft">
          {paragraph}
        </p>
      ))}
      {list ? (
        <ul className="mt-6 grid gap-x-10 gap-y-2.5 text-[1.0625rem] text-ink sm:grid-cols-2">
          {list.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-gold" />
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </Reveal>
  );
}

/** Questions and answers as native disclosure elements, with FAQPage structured data. */
export function FaqList({ title = "Questions parents ask", items }: { title?: string; items: Faq[] }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <h2 className="type-caps-sm text-ink">{title}</h2>
      <div className="divide-y divide-blue-200 border-y border-blue-200">
        {items.map((item) => (
          <details key={item.q} className="group/faq py-1">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[1.125rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {item.q}
              <PlusIcon
                aria-hidden
                size={20}
                weight="bold"
                className="mt-1 shrink-0 text-brand transition-transform duration-200 ease-soft group-open/faq:rotate-45"
              />
            </summary>
            <p className="max-w-[62ch] pb-6 text-[1.0625rem] leading-[1.65] text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqLd(items)} />
    </div>
  );
}

/** The closing prompt on content pages. */
export function ApplyBand({ title = "Ready to take the next step?", text }: { title?: string; text?: string }) {
  return (
    <section className="relative py-[clamp(3.5rem,8vw,7rem)]">
      <div className="wrap">
        <Reveal className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-brand p-[clamp(1.75rem,5vw,4rem)] text-white lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.25rem)] leading-[1.05] font-bold">{title}</h2>
            <p className="mt-3 max-w-[48ch] text-[1.125rem] text-blue-100">
              {text ?? "Visit the school, meet the staff and see the classrooms for yourself."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button href="/admissions#apply" size="lg" arrow>
              Apply now
            </Button>
            <Button href="/contact#visit" size="lg" variant="ghost" className="border-white/40 bg-white/10 text-white hover:border-white hover:text-white">
              Book a visit
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
