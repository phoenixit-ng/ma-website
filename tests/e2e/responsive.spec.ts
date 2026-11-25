import { expect, test } from "@playwright/test";
import { PUBLISHED } from "./paths";

const WIDTHS = [360, 390, 768, 1440];

for (const width of WIDTHS) {
  test(`no page scrolls sideways at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of PUBLISHED) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(1);
    }
  });
}

test("the home hero keeps its call to action in the first screen on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  await expect(page.locator("[data-scene='hero']").getByRole("link", { name: "Book a visit" })).toBeInViewport({ ratio: 1 });
});

test("phones load no scroll animation library", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (response) => {
    if (response.request().resourceType() !== "script") return;
    const body = await response.text().catch(() => "");
    // Markers from inside the libraries themselves; the site's own scene code only names them.
    if (/_gsap|GreenSock|lenis-stopped/.test(body)) scripts.push(response.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(2500);
  expect(scripts).toEqual([]);
});

test("desktops do load the scroll animation library, so the check above can fail", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (response) => {
    if (response.request().resourceType() !== "script") return;
    const body = await response.text().catch(() => "");
    if (/_gsap|GreenSock|lenis-stopped/.test(body)) scripts.push(response.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => scripts.length, { timeout: 15_000 }).toBeGreaterThan(0);
});
