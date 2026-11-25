import type { MetadataRoute } from "next";
import { getEvents, getNews, getPages } from "@/lib/content";
import { photos } from "@/content/photos.generated";
import { absoluteUrl } from "@/lib/seo/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = getPages()
    .filter((page) => page.published && page.index)
    .map((page) => ({
      url: absoluteUrl(page.path),
      changeFrequency: page.path === "/" || page.path === "/news" || page.path === "/events" ? "weekly" : "monthly",
      priority: page.path === "/" ? 1 : page.path.split("/").length > 2 ? 0.7 : 0.8,
      images: (page.photos ?? []).filter((stem) => photos[stem]).map((stem) => absoluteUrl(photos[stem].src)),
    }));

  const news: MetadataRoute.Sitemap = (await getNews()).map((item) => ({
    url: absoluteUrl(`/news/${item.slug}`),
    lastModified: item.date,
    priority: 0.6,
  }));

  const events: MetadataRoute.Sitemap = (await getEvents()).map((item) => ({
    url: absoluteUrl(`/events/${item.slug}`),
    lastModified: item.date,
    priority: 0.6,
  }));

  return [...pages, ...news, ...events];
}
