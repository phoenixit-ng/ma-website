// The only entry point pages use for content. Today these read local files. When the portal API
// exists, the async loaders below call it instead and no page changes.
import path from "node:path";
import { FilterXSS } from "xss";
import { pages } from "@/content/pages";
import { admissions, about, alsoOnCampus, facilities, faq, parentNotes, schoolDay, schoolLife } from "@/content/school";
import { site } from "@/content/site";
import { stages } from "@/content/stages";
import { portalConfigFromEnv, portalRequest } from "@/lib/portal/client";
import { loadItems } from "./load";
import { selectAnnouncements, selectUpcoming, sortNewestFirst } from "./publish";
import type { CalendarEntry, EventItem, Facility, Faq, NewsCategory, NewsItem, PageMeta, Site, Stage } from "./types";

export { hasPlaceholder } from "./publish";
export type * from "./types";

export const getSite = (): Site => site;
export const getStages = (): Stage[] => stages;
export const getStage = (slug: string): Stage | undefined => stages.find((stage) => stage.slug === slug);
export const getFacilities = (): Facility[] => facilities;
export const getAlsoOnCampus = (): string[] => alsoOnCampus;
export const getFaq = (group: "admissions" | "general"): Faq[] => faq[group];
export const getAbout = () => about;
export const getAdmissions = () => admissions;
export const getSchoolLife = () => schoolLife;
export const getSchoolDay = () => schoolDay;
export const getParentNotes = () => parentNotes;
export const getCalendar = (): CalendarEntry[] => [];

export const getPages = (): PageMeta[] => pages;
export const getPage = (pathname: string): PageMeta | undefined => pages.find((page) => page.path === pathname);
export const isPublished = (pathname: string): boolean => getPage(pathname)?.published ?? false;

const bodyFilter = new FilterXSS({
  whiteList: {
    p: [],
    h2: [],
    h3: [],
    ul: [],
    ol: [],
    li: [],
    strong: [],
    em: [],
    blockquote: [],
    br: [],
    a: ["href", "title"],
    img: ["src", "alt", "width", "height"],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
});

export const sanitiseBody = (html: string): string => bodyFilter.process(html);

const PORTAL_PAGE_SIZE = 50;
const PORTAL_MAX_PAGES = 20;

/**
 * News and events come from the portal's Front CMS when PORTAL_API_URL and PORTAL_API_SECRET are
 * set, and from src/content otherwise. A portal failure throws on purpose: during a background
 * refresh Next.js then keeps serving the last good page, and a build fails loudly instead of
 * publishing empty news. Cached for ten minutes and refreshed sooner by the portal's webhook.
 */
async function readItems<T>(folder: "news" | "events"): Promise<T[]> {
  const portal = portalConfigFromEnv();
  if (!portal) return loadItems<T>(path.join(process.cwd(), "src", "content", folder));

  const items: T[] = [];
  for (let page = 1; page <= PORTAL_MAX_PAGES; page++) {
    const reply = await portalRequest<T[]>(portal, "GET", `/api/v1/public/${folder}?page=${page}&limit=${PORTAL_PAGE_SIZE}`, {
      next: { tags: [folder], revalidate: 600 },
    });
    items.push(...reply.data);
    if (!reply.meta?.hasMore) break;
  }
  return items;
}

async function allNews(): Promise<NewsItem[]> {
  const items = await readItems<NewsItem>("news");
  return sortNewestFirst(items.map((item) => ({ ...item, bodyHtml: sanitiseBody(item.bodyHtml) })));
}

/** News and blog posts, newest first. Announcements have their own loader. */
export async function getNews(limit?: number, category?: NewsCategory): Promise<NewsItem[]> {
  const items = (await allNews()).filter((item) =>
    category ? item.category === category : item.category !== "announcement",
  );
  return limit ? items.slice(0, limit) : items;
}

export async function getNewsItem(slug: string): Promise<NewsItem | undefined> {
  return (await allNews()).find((item) => item.slug === slug);
}

export async function getAnnouncements(): Promise<NewsItem[]> {
  return selectAnnouncements((await allNews()).filter((item) => item.category === "announcement"));
}

async function allEvents(): Promise<EventItem[]> {
  const items = await readItems<EventItem>("events");
  return items.map((item) => ({ ...item, bodyHtml: sanitiseBody(item.bodyHtml) }));
}

/** Events that have not finished yet, soonest first. */
export async function getEvents(limit?: number): Promise<EventItem[]> {
  const items = selectUpcoming(await allEvents());
  return limit ? items.slice(0, limit) : items;
}

export async function getEvent(slug: string): Promise<EventItem | undefined> {
  return (await allEvents()).find((item) => item.slug === slug);
}
