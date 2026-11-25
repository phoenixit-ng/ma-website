import Link from "next/link";
import { Block } from "@/components/site/blocks";
import { PageBanner } from "@/components/site/page-banner";
import { Reveal } from "@/components/motion/reveal";
import { getEvents } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/events");
export const revalidate = 3600;

export default async function EventsPage() {
  const events = await getEvents();
  return (
    <>
      <PageBanner
        lead="Upcoming"
        accent="events"
        intro="Dates for families: open days, sports, cultural days, graduation and more."
        trail={[{ name: "Events", path: "/events" }]}
        shape="rings"
      />
      <Block className="pt-0">
        {events.length ? (
          <ul className="divide-y divide-blue-200 border-y border-blue-200">
            {events.map((event, index) => (
              <Reveal as="li" key={event.slug} order={index % 4} className="grid gap-3 py-8 md:grid-cols-[18rem_1fr] md:gap-10">
                <div className="font-semibold text-brand">
                  <time dateTime={event.start}>{formatDateRange(event.start, event.end)}</time>
                  <span className="block font-normal text-ink-soft">{event.venue}</span>
                </div>
                <div>
                  <h2 className="type-title text-ink">
                    <Link href={`/events/${event.slug}`} className="underline-offset-4 hover:text-brand hover:underline">
                      {event.title}
                    </Link>
                  </h2>
                  <p className="mt-2 max-w-[64ch] text-[1.0625rem] leading-[1.6] text-ink-soft">{event.excerpt}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl bg-tint p-[clamp(1.75rem,5vw,3.5rem)]">
            <p className="type-title text-ink">No upcoming events are listed yet.</p>
            <p className="mt-3 max-w-[56ch] text-ink-soft">
              The school shares dates with parents each term. They will also appear here once they are published.{" "}
              <Link href="/school-life" className="font-semibold text-brand underline-offset-4 hover:underline">
                See the events the school holds each year
              </Link>
              .
            </p>
          </div>
        )}
      </Block>
    </>
  );
}
