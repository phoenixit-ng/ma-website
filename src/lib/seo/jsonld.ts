import { getSite } from "@/lib/content";
import type { EventItem, Faq, NewsItem } from "@/lib/content/types";
import { mapLinks } from "@/lib/links";
import { absoluteUrl, SITE_TITLE, SITE_URL } from "./metadata";

const site = getSite();
const SCHOOL_ID = `${SITE_URL}/#school`;

const intlPhone = (local: string) => `+234${local.replace(/\D/g, "").replace(/^0/, "")}`;

const postalAddress = {
  "@type": "PostalAddress" as const,
  streetAddress: site.addressLines[0],
  addressLocality: "Kaduna",
  addressRegion: "Kaduna State",
  addressCountry: "NG",
};

export function schoolLd() {
  return {
    "@context": "https://schema.org" as const,
    "@type": "School" as const,
    "@id": SCHOOL_ID,
    name: site.name,
    alternateName: SITE_TITLE,
    url: SITE_URL,
    slogan: site.motto,
    description: `${site.name} is a ${site.curriculum} school in Sabo GRA, Kaduna, teaching Prep-class, Nursery, Primary and Secondary on one campus.`,
    logo: absoluteUrl("/apple-icon.png"),
    image: absoluteUrl("/photos/manna-campus-forecourt.jpg"),
    email: site.email,
    telephone: site.phones.map(intlPhone),
    address: postalAddress,
    geo: { "@type": "GeoCoordinates" as const, latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: mapLinks.google,
    areaServed: { "@type": "City" as const, name: "Kaduna" },
    // The school day, from the school's rules page: lessons start at 7.30 am and secondary closes at 2.30 pm.
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification" as const,
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "07:30",
      closes: "14:30",
    },
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org" as const,
    "@type": "WebSite" as const,
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_TITLE,
    inLanguage: "en-GB",
    publisher: { "@id": SCHOOL_ID },
  };
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org" as const,
    "@type": "BreadcrumbList" as const,
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: crumb.name,
      item: crumb.path === "/" ? SITE_URL : absoluteUrl(crumb.path),
    })),
  };
}

export function faqLd(faq: Faq[]) {
  return {
    "@context": "https://schema.org" as const,
    "@type": "FAQPage" as const,
    mainEntity: faq.map((entry) => ({
      "@type": "Question" as const,
      name: entry.q,
      acceptedAnswer: { "@type": "Answer" as const, text: entry.a },
    })),
  };
}

export function eventLd(event: EventItem) {
  return {
    "@context": "https://schema.org" as const,
    "@type": "Event" as const,
    name: event.title,
    description: event.excerpt,
    startDate: event.start,
    endDate: event.end,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    url: absoluteUrl(`/events/${event.slug}`),
    image: event.image ? absoluteUrl(event.image) : undefined,
    location: { "@type": "Place" as const, name: event.venue, address: postalAddress },
    organizer: { "@id": SCHOOL_ID },
  };
}

export function articleLd(item: NewsItem) {
  return {
    "@context": "https://schema.org" as const,
    "@type": (item.category === "blog" ? "BlogPosting" : "NewsArticle") as "BlogPosting" | "NewsArticle",
    headline: item.title,
    description: item.excerpt,
    datePublished: item.date,
    dateModified: item.date,
    mainEntityOfPage: absoluteUrl(`/news/${item.slug}`),
    image: item.image ? absoluteUrl(item.image) : undefined,
    author: { "@id": SCHOOL_ID },
    publisher: { "@id": SCHOOL_ID },
  };
}
