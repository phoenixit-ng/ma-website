import Link from "next/link";
import { Block, FaqList } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { getAnnouncements, getFaq, getParentNotes, getSchoolDay, getSite } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { telHref } from "@/lib/links";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/parents");
export const revalidate = 3600;

export default async function ParentsPage() {
  const site = getSite();
  const announcements = await getAnnouncements();
  return (
    <>
      <PageBanner
        lead="For"
        accent="parents"
        intro="The practical things: the parent portal, the school day, what we ask of families, and how to check results."
        trail={[{ name: "Parents", path: "/parents" }]}
        shape="sphere"
      />

      {announcements.length ? (
        <Block className="pt-0">
          <h2 className="type-caps-sm text-ink">Announcements</h2>
          <ul className="mt-8 divide-y divide-blue-200 border-y border-blue-200">
            {announcements.map((item) => (
              <li key={item.slug} className="py-5">
                <time dateTime={item.date} className="text-[0.9375rem] font-semibold text-brand">
                  {formatDate(item.date)}
                </time>
                <h3 className="type-title mt-1 text-ink">
                  <Link href={`/news/${item.slug}`} className="underline-offset-4 hover:underline">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-1 text-ink-soft">{item.excerpt}</p>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <Block className="pt-0">
        <Reveal className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-brand p-[clamp(1.75rem,5vw,4rem)] text-white lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.25rem)] leading-[1.05] font-bold">Parent portal</h2>
            <p className="mt-3 max-w-[50ch] text-[1.125rem] text-blue-100">
              Sign in with the details the school gave you to follow your child's records.
            </p>
          </div>
          <Button href={site.portalUrl} size="lg" arrow>
            Open the parent portal
          </Button>
        </Reveal>
      </Block>

      <Block tint>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <h2 className="type-caps-sm text-ink">The school day</h2>
            <p className="mt-5 max-w-[40ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              School runs Monday to Friday in term time. Every section starts at 7.30 am.
            </p>
          </div>
          <dl className="border-t border-blue-200">
            {getSchoolDay().map((entry) => (
              <div key={entry.section} className="flex items-baseline justify-between gap-6 border-b border-blue-200 py-5">
                <dt className="type-title text-ink">{entry.section}</dt>
                <dd className="text-[1.125rem] font-semibold text-brand">{entry.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Block>

      <Block>
        <h2 className="type-caps text-ink">
          Working <span className="text-brand">together</span>
        </h2>
        <ul className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {getParentNotes().map((note, index) => (
            <Reveal as="li" key={note.title} order={index % 2}>
              <h3 className="type-title text-ink">{note.title}</h3>
              <p className="mt-2 max-w-[48ch] text-[1.0625rem] leading-[1.65] text-ink-soft">{note.text}</p>
            </Reveal>
          ))}
        </ul>
      </Block>

      <Block id="results" tint className="scroll-mt-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className="type-caps-sm text-ink">Checking results</h2>
          <div>
            <p className="max-w-[56ch] text-[1.125rem] leading-[1.65] text-ink-soft">
              Once the school publishes a term's results, you can see them and download the report card on the results
              page. You need your child's registration number and date of birth. If the page cannot find a result, please
              call the school office.
            </p>
            <Button href="/results" variant="brand" className="mt-6">
              Check results
            </Button>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="text-[1.125rem] font-semibold text-brand underline-offset-4 hover:underline">
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Block>

      <Block>
        <FaqList title="Quick answers" items={getFaq("general")} />
      </Block>
    </>
  );
}
