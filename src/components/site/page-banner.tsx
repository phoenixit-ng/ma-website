import Link from "next/link";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { JsonLd } from "@/components/site/json-ld";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type { Shape } from "@/lib/motion/shapes";
import { breadcrumbLd } from "@/lib/seo/jsonld";

export type Crumb = { name: string; path: string };

type PageBannerProps = {
  lead: string;
  accent?: string;
  intro: string;
  /** Pages between Home and this one, then this page last. */
  trail: Crumb[];
  photo?: string;
  shape?: Shape;
};

/** The top of every inner page: breadcrumb, the page's one h1, an introduction and a photo. */
export function PageBanner({ lead, accent, intro, trail, photo, shape = "rings" }: PageBannerProps) {
  const crumbs = [{ name: "Home", path: "/" }, ...trail];
  return (
    <section
      data-shape={shape}
      data-cx="0.84"
      data-cy="0.3"
      data-scale="0.95"
      data-cx-sm="0.8"
      data-cy-sm="0.14"
      data-scale-sm="0.8"
      className="relative pt-[calc(var(--header-h)+clamp(2rem,6vw,5rem))] pb-[clamp(3rem,7vw,6rem)]"
    >
      <div className="wrap grid items-end gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-ink-soft">
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1;
                return (
                  <li key={crumb.path} className="flex items-center gap-1.5">
                    {last ? (
                      <span aria-current="page" className="font-semibold text-ink">
                        {crumb.name}
                      </span>
                    ) : (
                      <>
                        <Link href={crumb.path} className="underline-offset-4 hover:text-brand hover:underline">
                          {crumb.name}
                        </Link>
                        <CaretRightIcon aria-hidden size={12} weight="bold" />
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
          <SectionHeading as="h1" lead={lead} accent={accent} className="hero-rise mt-6" />
          <p className="type-lead hero-fade mt-6 max-w-[46ch]" style={{ animationDelay: "120ms" }}>
            {intro}
          </p>
        </div>
        {photo ? (
          <Reveal kind="clip" className="overflow-hidden rounded-3xl shadow-glow">
            <Photo stem={photo} sizes="(min-width: 1024px) 34vw, 92vw" priority className="aspect-[4/3]" />
          </Reveal>
        ) : null}
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </section>
  );
}
