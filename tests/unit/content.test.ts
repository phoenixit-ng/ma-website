import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import {
  getAnnouncements,
  getEvents,
  getNews,
  getPages,
  getSite,
  getStage,
  getStages,
  hasPlaceholder,
  isPublished,
} from "@/lib/content";
import { selectAnnouncements, sortNewestFirst } from "@/lib/content/publish";

describe("site facts", () => {
  it("carries the school's phones and email from the brand kit", () => {
    const site = getSite();
    expect(site.phones).toEqual(["0802 271 4004", "0912 904 0404", "0809 044 4402"]);
    expect(site.email).toBe("info@mannaacademy.sch.ng");
    expect(site.geo).toEqual({ lat: 10.44900227, lng: 7.46425266 });
  });
});

describe("stages", () => {
  it("lists the four stages in school order", () => {
    expect(getStages().map((stage) => stage.slug)).toEqual([
      "prep-class-and-nursery",
      "primary",
      "junior-secondary",
      "senior-secondary",
    ]);
  });

  it("finds a stage by slug and returns undefined for an unknown one", () => {
    expect(getStage("primary")?.name).toBe("Primary");
    expect(getStage("sixth-form")).toBeUndefined();
  });

  it("uses only photos that exist", async () => {
    const { photos } = await import("@/content/photos.generated");
    for (const stage of getStages()) expect(photos[stage.photo]).toBeDefined();
  });
});

describe("news and events", () => {
  it("returns news newest first and honours the limit", async () => {
    const all = await getNews();
    const dates = all.map((item) => item.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect((await getNews(3)).length).toBeLessThanOrEqual(3);
  });

  it("sorts any list newest first", () => {
    const sorted = sortNewestFirst([{ date: "2025-01-02" }, { date: "2026-03-01" }, { date: "2025-12-31" }]);
    expect(sorted.map((item) => item.date)).toEqual(["2026-03-01", "2025-12-31", "2025-01-02"]);
  });

  it("drops announcements that have expired", () => {
    const now = new Date("2026-11-25T12:00:00+01:00");
    const kept = selectAnnouncements(
      [
        { slug: "old", expires: "2026-11-24" },
        { slug: "today", expires: "2026-11-25" },
        { slug: "open" },
      ],
      now,
    );
    expect(kept.map((item) => item.slug)).toEqual(["today", "open"]);
  });

  it("returns arrays even when no content files exist", async () => {
    expect(Array.isArray(await getEvents())).toBe(true);
    expect(Array.isArray(await getAnnouncements())).toBe(true);
  });
});

describe("publishing", () => {
  it("spots bracketed placeholders", () => {
    expect(hasPlaceholder("[Founded year]")).toBe(true);
    expect(hasPlaceholder("Basic 1 to 6")).toBe(false);
  });

  it("keeps privacy and results unpublished and results out of the index", () => {
    expect(isPublished("/privacy")).toBe(false);
    expect(isPublished("/results")).toBe(false);
    expect(isPublished("/admissions")).toBe(true);
    expect(isPublished("/no-such-page")).toBe(false);
    expect(getPages().find((page) => page.path === "/results")?.index).toBe(false);
  });

  it("includes the blueprint pages", () => {
    const paths = getPages().map((page) => page.path);
    for (const expected of ["/school-life", "/parents", "/academics/calendar"]) expect(paths).toContain(expected);
  });

  it("fails the placeholder check when a published page holds a placeholder", () => {
    const script = path.resolve(__dirname, "../../scripts/check-placeholders.mjs");
    const run = (fixture: string) => {
      try {
        execFileSync("node", [script, "--fixture", path.resolve(__dirname, "fixtures", fixture)], { stdio: "pipe" });
        return 0;
      } catch (error) {
        return (error as { status: number }).status;
      }
    };
    expect(run("published-with-placeholder.json")).toBe(1);
    expect(run("unpublished-with-placeholder.json")).toBe(0);
    expect(run("published-clean.json")).toBe(0);
  }, 30_000);
});
