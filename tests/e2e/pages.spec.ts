import { expect, test, type Page } from "@playwright/test";

const STAGES = ["prep-class-and-nursery", "primary", "junior-secondary", "senior-secondary"];

async function jsonLdTypes(page: Page): Promise<string[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((block) => {
    const data = JSON.parse(block);
    return (Array.isArray(data) ? data : [data]).map((entry) => entry["@type"] as string);
  });
}

test.describe("about and academics", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  for (const path of ["/about", "/academics", ...STAGES.map((slug) => `/academics/${slug}`)]) {
    test(`${path} loads with one main heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    });
  }

  test("stage pages carry FAQ and breadcrumb data and their own titles", async ({ page }) => {
    const titles = new Set<string>();
    for (const slug of STAGES) {
      await page.goto(`/academics/${slug}`);
      const types = await jsonLdTypes(page);
      expect(types).toContain("FAQPage");
      expect(types).toContain("BreadcrumbList");
      expect(types).toContain("School");
      titles.add(await page.title());
      await expect(page.locator("details").first()).toBeVisible();
    }
    expect(titles.size).toBe(STAGES.length);
  });

  test("the primary page is written for parents searching in Kaduna", async ({ page }) => {
    await page.goto("/academics/primary");
    await expect(page).toHaveTitle("Primary school in Kaduna, Basic 1 to 6 | Manna Academy, Kaduna");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/academics\/primary$/);
    await expect(page.getByRole("main")).toContainText("Basic Science and Technology");
  });

  test("an unknown stage is a 404", async ({ page }) => {
    const response = await page.goto("/academics/sixth-form");
    expect(response?.status()).toBe(404);
  });

  test("the about page tells the school's story and values", async ({ page }) => {
    await page.goto("/about");
    const main = page.getByRole("main");
    await expect(main).toContainText("Micro Manna Limited");
    for (const value of ["Motivated", "Affectionate", "Neat", "Nurturing", "Advancement"]) {
      await expect(main).toContainText(value);
    }
  });
});

test.describe("school life, admissions, facilities, gallery, parents, contact", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  for (const path of ["/school-life", "/admissions", "/facilities", "/gallery", "/parents", "/contact"]) {
    test(`${path} loads with one main heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    });
  }

  test("admissions has FAQ data and a form with a label on every field and no file upload", async ({ page }) => {
    await page.goto("/admissions");
    expect(await jsonLdTypes(page)).toContain("FAQPage");
    await page.locator("#apply").scrollIntoViewIfNeeded();
    const form = page.locator("#apply form");
    await expect(form).toBeVisible();
    await expect(form.locator('input[type="file"]')).toHaveCount(0);
    const unlabelled = await form.locator("input:not([type=hidden]), select, textarea").evaluateAll((controls) =>
      controls.filter((control) => {
        const input = control as HTMLInputElement;
        if (input.tabIndex === -1) return false;
        return !(input.labels && input.labels.length > 0) && !input.getAttribute("aria-label");
      }).length,
    );
    expect(unlabelled).toBe(0);
  });

  test("the application form moves through its steps and reports missing fields", async ({ page }) => {
    await page.goto("/admissions");
    await page.locator("#apply").scrollIntoViewIfNeeded();
    const form = page.locator("#apply form");
    await form.getByRole("button", { name: "Continue" }).click();
    await expect(form.getByText("Enter the child's first name")).toBeVisible();
    await form.getByLabel("First name").fill("Zainab");
    await form.getByLabel("Surname").fill("Lawal");
    await form.getByLabel("Date of birth").fill("2019-03-14");
    await form.getByLabel("Gender").selectOption("Female");
    await form.getByLabel("Class applying for").selectOption("Basic 2");
    await form.getByRole("button", { name: "Continue" }).click();
    await expect(form.getByRole("heading", { name: "Parent or guardian" })).toBeVisible();
  });

  test("the gallery opens a photo, moves with the arrow key and returns focus on Escape", async ({ page }) => {
    await page.goto("/gallery");
    const first = page.getByRole("button", { name: /^View photo:/ }).first();
    await first.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const caption = dialog.locator("[data-lightbox-caption]");
    const before = await caption.textContent();
    await page.keyboard.press("ArrowRight");
    await expect(caption).not.toHaveText(before ?? "");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(first).toBeFocused();
  });

  test("the contact page links to the map with the school's coordinates", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator('a[href*="10.44900227,7.46425266"]').first()).toBeVisible();
    await expect(page.locator("#visit")).toBeVisible();
    await page.locator("#enquiry").scrollIntoViewIfNeeded();
    await expect(page.locator("#enquiry form")).toBeVisible();
  });

  test("the parents page explains results and links to the portal", async ({ page }) => {
    await page.goto("/parents");
    await expect(page.locator("#results")).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /manna portal/i }).first()).toHaveAttribute(
      "href",
      "https://portal.mannaacademy.sch.ng/site/login",
    );
    await expect(page.getByRole("main")).toContainText("7.30 am to 2.00 pm");
  });
});
