import { describe, expect, it } from "vitest";
import { pathsForEvent, TAG_PATHS } from "@/lib/revalidate";
import { securityHeaders } from "@/lib/seo/security-headers";

describe("pathsForEvent", () => {
  it("adds the single page for a news or event slug", () => {
    const news = pathsForEvent(["news"], "sports-day");
    expect(news).toContain("/news/sports-day");
    for (const path of TAG_PATHS.news) expect(news).toContain(path);
    expect(pathsForEvent(["events"], "carol-service")).toContain("/events/carol-service");
  });

  it("ignores unknown tags and unsafe slugs", () => {
    expect(pathsForEvent(["gossip"], "x")).toEqual([]);
    expect(pathsForEvent(["news"], "../admin")).not.toContain("/news/../admin");
    expect(pathsForEvent(["news"], "a/b")).toEqual(TAG_PATHS.news);
  });

  it("lists each path once", () => {
    const paths = pathsForEvent(["news", "announcements"]);
    expect(paths.length).toBe(new Set(paths).size);
  });
});

describe("portal images", () => {
  const imgSrc = (origins?: string[]) =>
    securityHeaders(false, origins)
      .find((header) => header.key === "Content-Security-Policy")!
      .value.split("; ")
      .find((part) => part.startsWith("img-src"));

  it("allows the portal origin only when given", () => {
    expect(imgSrc(["https://portal.mannaacademy.sch.ng"])).toBe("img-src 'self' data: blob: https://portal.mannaacademy.sch.ng");
    expect(imgSrc()).toBe("img-src 'self' data: blob:");
  });
});
