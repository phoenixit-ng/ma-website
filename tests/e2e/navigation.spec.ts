import { expect, test } from "@playwright/test";

// Client-side navigation away from the home page unmounts every pinned scene. These tests keep
// motion on, because the scroll library's pin wrappers are what used to break the unmount.

test("navigating from the home page to another page and back works", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator(".pin-spacer").first()).toBeAttached({ timeout: 15_000 });

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("About");

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Admissions" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Admissions");

  await page.getByRole("link", { name: "Manna Academy, home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Expanding minds" })).toBeVisible();
  await expect(page.locator(".pin-spacer").first()).toBeAttached({ timeout: 15_000 });

  expect(errors).toEqual([]);
});

test("navigating away from the middle of a pinned scene works", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator(".pin-spacer").first()).toBeAttached({ timeout: 15_000 });
  await page.mouse.move(700, 450);
  for (let step = 0; step < 6; step++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(200);
  }

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Contact");
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(50);
  expect(errors).toEqual([]);
});

test("resizing from desktop to phone width does not break the page", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator(".pin-spacer").first()).toBeAttached({ timeout: 15_000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".pin-spacer")).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Expanding minds" })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".pin-spacer").first()).toBeAttached({ timeout: 15_000 });
  expect(errors).toEqual([]);
});
