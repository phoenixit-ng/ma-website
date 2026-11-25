import { notFound } from "next/navigation";
import { Block } from "@/components/site/blocks";
import { CATEGORY_LABELS, NewsFilter, NewsList } from "@/components/site/news-list";
import { PageBanner } from "@/components/site/page-banner";
import { getAnnouncements, getNews } from "@/lib/content";
import type { NewsCategory } from "@/lib/content/types";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ category: string }> };

const CATEGORIES = Object.keys(CATEGORY_LABELS) as NewsCategory[];
const isCategory = (value: string): value is NewsCategory => (CATEGORIES as string[]).includes(value);

const EMPTY: Record<NewsCategory, string> = {
  news: "No news has been posted yet.",
  blog: "No blog posts have been published yet.",
  announcement: "There are no announcements at the moment.",
};

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) return {};
  return buildMetadata(`/news/category/${category}`, {
    title: `${CATEGORY_LABELS[category]} from Manna Academy`,
    description: `${CATEGORY_LABELS[category]} from Manna Academy, Kaduna.`,
  });
}

export default async function NewsCategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  const items = category === "announcement" ? await getAnnouncements() : await getNews(undefined, category);
  return (
    <>
      <PageBanner
        lead={CATEGORY_LABELS[category]}
        accent="from the school"
        intro="Use the links below to switch between news, blog posts and announcements."
        trail={[
          { name: "News", path: "/news" },
          { name: CATEGORY_LABELS[category], path: `/news/category/${category}` },
        ]}
        shape="star"
      />
      <Block className="pt-0">
        <NewsFilter active={category} />
        <div className="mt-10">
          <NewsList items={items} empty={EMPTY[category]} />
        </div>
      </Block>
    </>
  );
}
