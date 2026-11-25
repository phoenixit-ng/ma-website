// The only entry point pages use for content. Today these read local files. When the portal API
// exists, the async loaders below call it instead and no page changes.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { FilterXSS } from "xss";
import { pages } from "@/content/pages";
import { admissions, about, alsoOnCampus, facilities, faq, parentNotes, schoolDay, schoolLife } from "@/content/school";
import { site } from "@/content/site";
import { stages } from "@/content/stages";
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

async function readItems<T>(folder: "news" | "events"): Promise<T[]> {
  const dir = path.join(process.cwd(), "src", "content", folder);
  let files: string[];
  try {
    files = (await readdir(dir)).filter((file) => file.endsWith(".json"));
  } catch {
    return [];
  }
  return Promise.all(files.map(async (file) => JSON.parse(await readFile(path.join(dir, file), "utf8")) as T));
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
