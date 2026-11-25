import { expect, test } from "@playwright/test";
import { PUBLISHED } from "./paths";

test.use({ javaScriptEnabled: false });

for (const path of PUBLISHED) {
  test(`${path} is complete without JavaScript`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const text = (await page.getByRole("main").innerText()).replace(/\s+/g, " ");
    expect(text.length).toBeGreaterThan(200);

    const missingAlt = await page.locator("img:not([alt])").count();
    expect(missingAlt).toBe(0);

    await expect(page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Admissions" })).toBeVisible();

    // Nothing may be left hidden waiting for a script to reveal it.
    const hidden = await page.locator("main [data-reveal]").evaluateAll(
      (nodes) => nodes.filter((node) => Number(getComputedStyle(node).opacity) < 1).length,
    );
    expect(hidden).toBe(0);
  });
}

test("a phone without JavaScript still has a way to the site's pages from the header", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const menu = page.locator("header").getByRole("link", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("href", "#footer-nav");
  await expect(page.locator("#footer-nav").getByRole("link", { name: "Admissions" })).toBeAttached();
  // The script-driven menu button cannot work here, so it must not be offered.
  await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
});
