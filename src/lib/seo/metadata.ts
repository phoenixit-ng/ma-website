import type { Metadata } from "next";
import { getPage, getSite } from "@/lib/content";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mannaacademy.sch.ng").replace(/\/$/, "");

export const absoluteUrl = (pathname: string) => `${SITE_URL}${pathname}`;

const site = getSite();
export const SITE_TITLE = `${site.name}, ${site.place}`;

const OG_SECTIONS = ["about", "academics", "admissions", "contact", "facilities", "gallery", "news"];

/** The kit's share image for the page's section, or the default one. */
export function ogImage(pathname: string): string {
  if (pathname === "/") return "/og/home.jpg";
  const section = pathname.split("/")[1];
  const name = section === "events" ? "news" : section === "school-life" ? "facilities" : section;
  return `/og/${OG_SECTIONS.includes(name) ? name : "default"}.jpg`;
}

type Overrides = { title?: string; description?: string; image?: string; type?: "website" | "article" };

/** Metadata for a route in the page list: title, description, canonical, share cards, robots. */
export function pageMetadata(pathname: string, overrides: Overrides = {}): Metadata {
  const page = getPage(pathname);
  if (!page) throw new Error(`No page entry for "${pathname}". Add it to src/content/pages.ts.`);
  return buildMetadata(pathname, {
    title: overrides.title ?? page.title,
    description: overrides.description ?? page.description,
    image: overrides.image,
    type: overrides.type,
    index: page.index && page.published,
  });
}

/** Metadata for a route that is not in the page list, such as a single news post. */
export function buildMetadata(
  pathname: string,
  { title, description, image, type = "website", index = true }: Required<Pick<Overrides, "title" | "description">> &
    Pick<Overrides, "image" | "type"> & { index?: boolean },
): Metadata {
  const url = absoluteUrl(pathname);
  const shareImage = image ?? ogImage(pathname);
  const shareTitle = pathname === "/" ? title : `${title} | ${SITE_TITLE}`;
  return {
    title: pathname === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: index ? undefined : { index: false, follow: false },
    openGraph: {
      type,
      url,
      title: shareTitle,
      description,
      siteName: SITE_TITLE,
      locale: "en_GB",
      images: [{ url: shareImage, width: 1200, height: 630, alt: SITE_TITLE }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [shareImage] },
  };
}
