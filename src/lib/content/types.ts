// Shapes follow the public projections proposed for the portal API (/api/v1/public/*),
// so the loaders in ./index.ts can switch from local files to the portal without page changes.

export type Site = {
  name: string;
  place: string;
  motto: string;
  curriculum: string;
  sections: string;
  addressLines: string[];
  phones: string[];
  email: string;
  portalUrl: string;
  geo: { lat: number; lng: number };
};

export type StageSlug = "prep-class-and-nursery" | "primary" | "junior-secondary" | "senior-secondary";

export type Faq = { q: string; a: string };

export type Stage = {
  slug: StageSlug;
  name: string;
  years: string;
  /** Two-tone heading: first line and accent line. */
  heading: [string, string];
  summary: string;
  body: { title: string; text: string[]; list?: string[] }[];
  photo: string;
  photos: string[];
  day?: string;
  faq: Faq[];
  seoTitle: string;
  seoDescription: string;
};

export type Facility = { slug: string; name: string; summary: string; photos: string[] };

export type NewsCategory = "news" | "blog" | "announcement";

export type NewsItem = {
  id: string;
  slug: string;
  title: string;
  /** ISO 8601 date. */
  date: string;
  category: NewsCategory;
  excerpt: string;
  bodyHtml: string;
  image?: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Announcements only: last day the notice is shown (ISO date). */
  expires?: string;
};

export type EventItem = Omit<NewsItem, "category" | "expires"> & {
  start: string;
  end?: string;
  venue: string;
};

export type CalendarEntry = { date: string; end?: string; title: string };

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  published: boolean;
  /** False keeps the page out of search engines and the sitemap. */
  index: boolean;
  /** Stems of photos shown on the page, for the image sitemap. */
  photos?: string[];
};
