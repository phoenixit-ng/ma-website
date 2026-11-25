import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { JsonLd } from "@/components/site/json-ld";
import { CATEGORY_LABELS } from "@/components/site/news-list";
import { PageBanner } from "@/components/site/page-banner";
import { getNews, getNewsItem } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { articleLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getNews()).map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await getNewsItem(slug);
  if (!item) return {};
  return buildMetadata(`/news/${item.slug}`, {
    title: item.seoTitle ?? item.title,
    description: item.seoDescription ?? item.excerpt,
    image: item.image,
    type: "article",
  });
}

export default async function NewsItemPage({ params }: Props) {
  const { slug } = await params;
  const item = await getNewsItem(slug);
  if (!item) notFound();
  return (
    <>
      <PageBanner
        lead={item.title}
        intro={item.excerpt}
        trail={[
          { name: "News", path: "/news" },
          { name: item.title, path: `/news/${item.slug}` },
        ]}
        shape="sphere"
      />
      <article className="wrap relative pb-[clamp(3.5rem,8vw,7rem)]">
        <p className="text-[0.9375rem] font-semibold text-brand">
          <time dateTime={item.date}>{formatDate(item.date)}</time>
          <span className="ml-3 font-normal text-ink-soft">{CATEGORY_LABELS[item.category]}</span>
        </p>
        {item.image ? (
          <img
            src={item.image}
            alt={item.imageAlt ?? ""}
            className="mt-8 w-full max-w-[1072px] rounded-3xl shadow-glow"
            loading="lazy"
          />
        ) : null}
        {/* The body is sanitised to a small allow-list in src/lib/content before it reaches here. */}
        <div className="rich mt-10 max-w-[68ch]" dangerouslySetInnerHTML={{ __html: item.bodyHtml }} />
        <Link href="/news" className="mt-12 inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
          <ArrowLeftIcon aria-hidden weight="bold" />
          All news
        </Link>
      </article>
      <JsonLd data={articleLd(item)} />
    </>
  );
}
