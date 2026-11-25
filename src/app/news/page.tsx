import { Block } from "@/components/site/blocks";
import { NewsFilter, NewsList } from "@/components/site/news-list";
import { PageBanner } from "@/components/site/page-banner";
import { getAnnouncements, getNews } from "@/lib/content";
import { sortNewestFirst } from "@/lib/content/publish";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("/news");
export const revalidate = 3600;

export default async function NewsPage() {
  const items = sortNewestFirst([...(await getNews()), ...(await getAnnouncements())]);
  return (
    <>
      <PageBanner
        lead="News"
        accent="and announcements"
        intro="What is happening at Manna Academy: news from the classrooms, notices for parents and writing from the school."
        trail={[{ name: "News", path: "/news" }]}
        shape="star"
      />
      <Block className="pt-0">
        <NewsFilter />
        <div className="mt-10">
          <NewsList items={items} empty="No news has been posted yet." />
        </div>
      </Block>
    </>
  );
}
