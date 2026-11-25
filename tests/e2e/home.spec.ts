import { expect, test, type Page } from "@playwright/test";

/** Scrolls with the wheel in small steps, the way a visitor does, until `seen` returns true. */
async function wheelUntil(page: Page, seen: () => Promise<boolean>, maxSteps = 60) {
  await page.mouse.move(700, 450);
  for (let step = 0; step < maxSteps; step++) {
    if (await seen()) return true;
    await page.mouse.wheel(0, 360);
    await page.waitForTimeout(220);
  }
  return seen();
}

for (const size of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
]) {
  test(`hero shows the headline and the visit link in the first screen on ${size.name}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    const hero = page.locator("[data-scene='hero']");
    const heading = hero.getByRole("heading", { level: 1, name: "Expanding minds" });
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(hero.getByRole("link", { name: "Book a visit" })).toBeInViewport({ ratio: 1 });
  });
}

test("hero copy holds four elements at most", async ({ page }) => {
  await page.goto("/");
  const count = await page.locator("[data-scene='hero'] [data-hero-copy] > *").count();
  expect(count).toBeGreaterThan(1);
  expect(count).toBeLessThanOrEqual(4);
});

test("hero headline is painted without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "Expanding minds" })).toBeVisible({ timeout: 1000 });
  await expect(page.getByRole("img", { name: /main building/i }).first()).toBeAttached();
  await context.close();
});

test("statement scene carries its heading and sentence", async ({ page }) => {
  await page.goto("/");
  const statement = page.locator("[data-scene='statement']");
  await expect(statement.getByRole("heading", { level: 2 })).toContainText("Nigerian roots");
  await expect(statement).toContainText("one school walks the whole way with your family");
});

test("the photo card steps through the campus, laboratories and library", async ({ page }) => {
  await page.goto("/");
  const card = page.locator("[data-scene='growing-card']");
  for (const label of ["The campus", "The laboratories", "The library"]) {
    await expect(card.getByText(label, { exact: true })).toBeAttached();
  }
  const seen = await wheelUntil(page, async () =>
    card.getByText("The laboratories", { exact: true }).evaluate((node) => {
      const box = node.getBoundingClientRect();
      const visible = box.top >= 0 && box.bottom <= window.innerHeight && box.width > 0;
      let opacity = 1;
      for (let el: Element | null = node; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
      return visible && opacity > 0.8;
    }),
  );
  expect(seen).toBe(true);
});

test("stacked photos reveal as they scroll into view on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const figure = page.locator("[data-scene='growing-card'] figure").first();
  await figure.scrollIntoViewIfNeeded();
  await expect
    .poll(
      () =>
        figure.locator("img").first().evaluate((img) => {
          const box = img.getBoundingClientRect();
          const probe = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          let clipped = false;
          for (let el: Element | null = img; el; el = el.parentElement) {
            const clip = getComputedStyle(el).clipPath;
            if (clip.includes("100%")) clipped = true;
          }
          return !clipped && (probe === img || img.contains(probe));
        }),
      { timeout: 5000 },
    )
    .toBe(true);
});
