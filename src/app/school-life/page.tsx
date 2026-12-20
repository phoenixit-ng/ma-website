import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { ApplyBand, Block } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";
import { getSchoolLife } from "@/lib/content";
import { pageMetadata } from "@/lib/seo/metadata";

const YEAR_PHOTOS = ["graduation-caps", "nursery-graduation", "pupils-presentation"];

export const metadata = pageMetadata("/school-life");

function TagList({ title, items }: { title: string; items: string[] }) {
  return (
    <Reveal>
      <h3 className="type-title text-ink">{title}</h3>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {items.map((item) => (
          <li key={item} className="rounded-full border border-blue-200 bg-white px-4 py-2 font-semibold text-ink">
            {item}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export default function SchoolLifePage() {
  const life = getSchoolLife();
  return (
    <>
      <PageBanner
        lead="School"
        accent="life"
        intro={life.intro}
        trail={[{ name: "School life", path: "/school-life" }]}
        photo="courtside-seats"
        shape="star"
      />

      <Block>
        <h2 className="type-caps text-ink">
          Learning <span className="text-brand">by doing</span>
        </h2>
        <ul className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr_1fr]">
          {life.strands.map((strand, index) => (
            <Reveal as="li" key={strand.title} order={index}>
              <div className="overflow-hidden rounded-3xl shadow-glow">
                <Photo
                  stem={strand.photo}
                  sizes="(min-width: 1024px) 34vw, 92vw"
                  className={index === 0 ? "aspect-[4/3]" : "aspect-[4/3] lg:aspect-[3/4]"}
                />
              </div>
              <h3 className="type-title mt-5 text-ink">{strand.title}</h3>
              <p className="mt-2 max-w-[42ch] text-ink-soft">{strand.text}</p>
            </Reveal>
          ))}
        </ul>
      </Block>

      <Block tint>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="type-caps-sm text-ink">Sport and clubs</h2>
            <p className="mt-5 max-w-[52ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              The campus has a football pitch and courts for basketball, tennis, volleyball and badminton. Clubs meet during
              the week, and robotics and enterprise sessions give pupils time to follow an idea through.
            </p>
          </div>
          <div className="flex flex-col gap-10">
            <TagList title="Sport" items={life.sports} />
            <TagList title="Clubs" items={life.clubs} />
          </div>
        </div>
      </Block>

      <Block>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <h2 className="type-caps-sm text-ink">Through the year</h2>
            <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              These are the days families put in the diary. Dates for the current session are shared with parents by the
              school.
            </p>
            <Link href="/events" className="mt-6 inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
              See upcoming events
              <ArrowRightIcon aria-hidden weight="bold" />
            </Link>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {life.yearEvents.map((event, index) => (
              <Reveal as="li" key={event} order={index % 4} className="border-b border-blue-200 py-4 font-display text-[1.2rem] font-medium text-ink">
                {event}
              </Reveal>
            ))}
          </ul>
        </div>
        <ul className="mt-14 grid gap-4 sm:grid-cols-3 lg:gap-6">
          {YEAR_PHOTOS.map((stem, index) => (
            <Reveal as="li" key={stem} kind="clip" order={index} className="overflow-hidden rounded-3xl shadow-md">
              <Photo stem={stem} sizes="(min-width: 640px) 30vw, 92vw" className="aspect-[3/2]" />
            </Reveal>
          ))}
        </ul>
      </Block>

      <Block tint>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="type-caps-sm text-ink">See where it all happens</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Link href="/facilities" className="inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
              Facilities
              <ArrowRightIcon aria-hidden weight="bold" />
            </Link>
            <Link href="/gallery" className="inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
              Photo gallery
              <ArrowRightIcon aria-hidden weight="bold" />
            </Link>
          </div>
        </div>
      </Block>

      <ApplyBand />
    </>
  );
}
