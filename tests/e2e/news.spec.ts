import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

for (const path of ["/news", "/events", "/news/category/blog", "/news/category/announcement"]) {
  test(`${path} loads with one main heading`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });
}

test("news and events explain themselves when there is nothing to show", async ({ page }) => {
  await page.goto("/news");
  await expect(page.getByRole("main")).toContainText("No news has been posted yet");
  await page.goto("/events");
  await expect(page.getByRole("main")).toContainText("No upcoming events are listed yet");
});

test("an unknown news item, event or category is a 404", async ({ page }) => {
  for (const path of ["/news/no-such-story", "/events/no-such-event", "/news/category/gossip"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test("old WordPress addresses redirect in one hop", async ({ request }) => {
  for (const [from, to] of [
    ["/about-us/", "/about"],
    ["/admission", "/admissions"],
    ["/contact-us/", "/contact"],
    ["/curriculum/", "/academics"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    expect(new URL(response.headers().location, "http://x").pathname).toBe(to);
  }
});

test("spam addresses answer 410 Gone", async ({ request }) => {
  const response = await request.get("/online-casino-pay-with-credit-card-a-practical-5/", { maxRedirects: 0 });
  expect(response.status()).toBe(410);
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
});
