import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { JsonLd } from "@/components/site/json-ld";
import { PageBanner } from "@/components/site/page-banner";
import { getEvent, getEvents } from "@/lib/content";
import { formatDateRange } from "@/lib/dates";
import { eventLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getEvents()).map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return {};
  return buildMetadata(`/events/${event.slug}`, {
    title: event.seoTitle ?? event.title,
    description: event.seoDescription ?? event.excerpt,
    image: event.image,
  });
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  return (
    <>
      <PageBanner
        lead={event.title}
        intro={event.excerpt}
        trail={[
          { name: "Events", path: "/events" },
          { name: event.title, path: `/events/${event.slug}` },
        ]}
        shape="rings"
      />
      <article className="wrap relative pb-[clamp(3.5rem,8vw,7rem)]">
        <dl className="grid max-w-2xl gap-6 rounded-3xl bg-tint p-8 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-ink-soft">When</dt>
            <dd className="type-title mt-1 text-ink">
              <time dateTime={event.start}>{formatDateRange(event.start, event.end)}</time>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-soft">Where</dt>
            <dd className="type-title mt-1 text-ink">{event.venue}</dd>
          </div>
        </dl>
        {/* The body is sanitised to a small allow-list in src/lib/content before it reaches here. */}
        <div className="rich mt-10 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: event.bodyHtml }} />
        <Link href="/events" className="mt-12 inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
          <ArrowLeftIcon aria-hidden weight="bold" />
          All events
        </Link>
      </article>
      <JsonLd data={eventLd(event)} />
    </>
  );
}
