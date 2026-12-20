import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { articleLd, breadcrumbLd, eventLd, faqLd, schoolLd, websiteLd } from "@/lib/seo/jsonld";
import { pageMetadata, SITE_URL } from "@/lib/seo/metadata";
import { securityHeaders } from "@/lib/seo/security-headers";

describe("structured data", () => {
  it("describes the school with its address, coordinates and phones", () => {
    const school = schoolLd();
    expect(school["@type"]).toBe("School");
    expect(school.address.streetAddress).toBe("Plot C2A Hakimi Road, off Kachia Road");
    expect(school.address.addressLocality).toBe("Kaduna");
    expect(school.address.addressCountry).toBe("NG");
    expect(school.geo.latitude).toBe(10.44900227);
    expect(school.geo.longitude).toBe(7.46425266);
    expect(school.telephone).toEqual(["+2348022714004", "+2349129040404", "+2348090444402"]);
  });

  it("builds one question per FAQ entry", () => {
    const ld = faqLd([
      { q: "Where is the school?", a: "In Sabo GRA." },
      { q: "When does the day start?", a: "At 7.30 am." },
    ]);
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toHaveLength(2);
    expect(ld.mainEntity[0]).toMatchObject({ "@type": "Question", name: "Where is the school?" });
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe("In Sabo GRA.");
  });

  it("numbers breadcrumbs from 1 with absolute URLs", () => {
    const ld = breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Academics", path: "/academics" },
    ]);
    expect(ld.itemListElement.map((item) => item.position)).toEqual([1, 2]);
    expect(ld.itemListElement[1].item).toBe(`${SITE_URL}/academics`);
  });

  it("leaves the search action out of the website entity", () => {
    expect(websiteLd()).not.toHaveProperty("potentialAction");
  });

  it("describes an event and a news article", () => {
    const base = { id: "1", slug: "open-day", title: "Open day", date: "2027-01-10", excerpt: "Come and see.", bodyHtml: "<p>Hi</p>" };
    const event = eventLd({ ...base, start: "2027-01-20T09:00:00+01:00", venue: "School hall" });
    expect(event["@type"]).toBe("Event");
    expect(event.startDate).toBe("2027-01-20T09:00:00+01:00");
    expect(event.location.name).toBe("School hall");
    const article = articleLd({ ...base, category: "news" });
    expect(article["@type"]).toBe("NewsArticle");
    expect(article.datePublished).toBe("2027-01-10");
    expect(article.mainEntityOfPage).toBe(`${SITE_URL}/news/open-day`);
  });
});

describe("metadata", () => {
  it("sets a canonical URL for each page", () => {
    expect(pageMetadata("/admissions").alternates?.canonical).toBe(`${SITE_URL}/admissions`);
    expect(pageMetadata("/").alternates?.canonical).toBe(`${SITE_URL}/`);
  });

  it("uses the page's own title and description", () => {
    const meta = pageMetadata("/academics/primary");
    expect(meta.title).toBe("Primary school in Kaduna, Basic 1 to 6");
    expect(String(meta.description)).toContain("Basic 1 to 6");
  });

  it("marks pages that must stay out of search as noindex", () => {
    expect(pageMetadata("/results").robots).toMatchObject({ index: false, follow: false });
    expect(pageMetadata("/admissions").robots).toBeUndefined();
  });

  it("throws for a route that is not in the page list", () => {
    expect(() => pageMetadata("/no-such-page")).toThrow();
  });
});

describe("sitemap and robots", () => {
  it("lists published, indexable pages only", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain(`${SITE_URL}/academics/primary`);
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).not.toContain(`${SITE_URL}/privacy`);
    expect(urls).not.toContain(`${SITE_URL}/results`);
    expect(urls).not.toContain(`${SITE_URL}/academics/calendar`);
  });

  it("attaches photos to pages for the image sitemap", async () => {
    const primary = (await sitemap()).find((entry) => entry.url.endsWith("/academics/primary"));
    expect(primary?.images?.length).toBeGreaterThan(0);
    expect(primary?.images?.[0]).toMatch(/^https:\/\/.+\/photos\/.+\.webp$/);
  });

  it("points robots at the sitemap and keeps API routes out", () => {
    const rules = robots();
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(rules.rules)).toContain("/api/");
  });
});

describe("security headers", () => {
  it("sends the agreed header set", () => {
    const names = securityHeaders(false).map((header) => header.key);
    expect(names).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "X-Frame-Options",
        "Strict-Transport-Security",
      ]),
    );
  });

  it("forbids framing and allows eval in development only", () => {
    const csp = (dev: boolean) => securityHeaders(dev).find((header) => header.key === "Content-Security-Policy")!.value;
    expect(csp(false)).toContain("frame-ancestors 'none'");
    expect(csp(false)).not.toContain("'unsafe-eval'");
    expect(csp(true)).toContain("'unsafe-eval'");
  });
});
