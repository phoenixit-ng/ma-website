import { expect, test } from "@playwright/test";
import { PUBLISHED } from "./paths";

for (const path of PUBLISHED) {
  test(`${path} holds still when reduced motion is requested`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForTimeout(1200);

    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.className)).not.toContain("lenis");

    const hidden = await page.locator("main [data-reveal]").evaluateAll(
      (nodes) => nodes.filter((node) => Number(getComputedStyle(node).opacity) < 1).length,
    );
    expect(hidden).toBe(0);
  });
}

test("the home page loads no animation library when reduced motion is requested", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (response) => {
    if (response.request().resourceType() !== "script") return;
    const body = await response.text().catch(() => "");
    // Markers from inside the libraries themselves; the site's own scene code only names them.
    if (/_gsap|GreenSock|lenis-stopped/.test(body)) scripts.push(response.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(2500);
  expect(scripts).toEqual([]);
});
