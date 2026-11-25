import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { getNews } from "@/lib/content";
import { formatDate } from "@/lib/dates";

/** The three latest news items. Renders nothing until the school has published three. */
export async function LatestNews() {
  const items = await getNews(3);
  if (items.length < 3) return null;
  const [lead, ...rest] = items;

  return (
    <section data-scene="news" className="relative py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading lead="Latest" accent="news" />
          <Link href="/news" className="inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
            All news
            <ArrowRightIcon aria-hidden weight="bold" />
          </Link>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Reveal as="article">
            <time dateTime={lead.date} className="text-[0.9375rem] font-semibold text-brand">
              {formatDate(lead.date)}
            </time>
            <h3 className="type-caps-sm mt-3 text-ink">
              <Link href={`/news/${lead.slug}`} className="underline-offset-8 hover:underline">
                {lead.title}
              </Link>
            </h3>
            <p className="type-lead mt-4 max-w-[52ch]">{lead.excerpt}</p>
          </Reveal>
          <ul className="flex flex-col divide-y divide-blue-200">
            {rest.map((item, index) => (
              <Reveal as="li" key={item.slug} order={index + 1} className="py-6 first:pt-0">
                <time dateTime={item.date} className="text-[0.9375rem] font-semibold text-brand">
                  {formatDate(item.date)}
                </time>
                <h3 className="type-title mt-2 text-ink">
                  <Link href={`/news/${item.slug}`} className="underline-offset-4 hover:underline">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-2 text-ink-soft">{item.excerpt}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
