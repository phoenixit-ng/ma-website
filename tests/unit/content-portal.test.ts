import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getEvents, getNews, getNewsItem } from "@/lib/content";

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const news = (slug: string, date: string, bodyHtml = "<p>Hello</p>") => ({
  id: slug,
  slug,
  title: slug,
  date,
  category: "news",
  excerpt: "Hello",
  bodyHtml,
  updatedAt: `${date}T09:00:00+01:00`,
});

describe("news and events from the portal", () => {
  beforeEach(() => {
    vi.stubEnv("PORTAL_API_URL", "https://portal.example");
    vi.stubEnv("PORTAL_API_SECRET", "s3cret");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("reads every page, newest first, with bodies sanitised", async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes("page=1")
        ? reply({ data: [news("b", "2026-11-20", '<p>Hi</p><script>alert(1)</script>')], meta: { page: 1, limit: 50, total: 2, hasMore: true } })
        : reply({ data: [news("a", "2026-11-25")], meta: { page: 2, limit: 50, total: 2, hasMore: false } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const items = await getNews();
    expect(items.map((item) => item.slug)).toEqual(["a", "b"]);
    expect(items[1].bodyHtml).toBe("<p>Hi</p>");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit & { next?: unknown }];
    expect(url).toBe("https://portal.example/api/v1/public/news?page=1&limit=50");
    expect(init.next).toEqual({ tags: ["news"], revalidate: 600 });
  });

  it("finds a single item and reads events from their own route", async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes("/events")
        ? reply({ data: [{ ...news("open-day", "2099-01-10"), category: undefined, start: "2099-01-10", venue: "Hall" }], meta: { hasMore: false } })
        : reply({ data: [news("a", "2026-11-25")], meta: { hasMore: false } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect((await getNewsItem("a"))?.title).toBe("a");
    expect((await getEvents()).map((event) => event.slug)).toEqual(["open-day"]);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/api/v1/public/events?page=1&limit=50"))).toBe(true);
  });

  it("fails loudly when the portal is down, so a refresh keeps the last good page", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => reply({ error: { code: "unavailable" } }, 503)));
    await expect(getNews()).rejects.toMatchObject({ status: 503 });
  });

  it("stops after twenty pages even if the portal keeps saying there is more", async () => {
    const fetchMock = vi.fn(async () => reply({ data: [], meta: { hasMore: true } }));
    vi.stubGlobal("fetch", fetchMock);
    await getNews();
    expect(fetchMock).toHaveBeenCalledTimes(20);
  });
});

describe("without the portal settings", () => {
  it("reads the local content folders and never calls the network", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(Array.isArray(await getNews())).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
