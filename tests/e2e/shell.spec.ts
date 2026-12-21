import { expect, test } from "@playwright/test";

test("skip link is the first tab stop and moves focus to main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("header navigation sits on one line and stays under 80 px at 1024 px", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  const header = page.locator("header").first();
  const box = await header.boundingBox();
  expect(box!.height).toBeLessThanOrEqual(80);
  const tops = await page.getByRole("navigation", { name: "Main" }).getByRole("link").evaluateAll((links) =>
    links.map((link) => Math.round(link.getBoundingClientRect().top)),
  );
  expect(tops.length).toBeGreaterThanOrEqual(6);
  expect(new Set(tops).size).toBe(1);
});

test("header offers the four entry points", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header.getByRole("link", { name: "Apply now" })).toBeVisible();
  await expect(header.getByRole("link", { name: "Contact", exact: true })).toBeVisible();
  await expect(header.getByRole("link", { name: "Manna Portal" })).toHaveAttribute("href", "https://portal.mannaacademy.sch.ng/site/login");
  await expect(header.getByRole("link", { name: "Check results" })).toBeVisible();
});

test("mobile menu opens as a dialog, traps focus and closes on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    expect(inside).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test("footer shows the address and three phone numbers", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Plot C2A Hakimi Road");
  for (const phone of ["0802 271 4004", "0912 904 0404", "0809 044 4402"]) {
    await expect(footer).toContainText(phone);
  }
});
