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

test("the photo card steps through the campus, computer room and courts", async ({ page }) => {
  // Scrolls through three long pinned scenes, which is slow when the whole suite runs at once.
  test.setTimeout(150_000);
  await page.goto("/");
  const card = page.locator("[data-scene='growing-card']");
  for (const label of ["The campus", "The computer room", "The sports courts"]) {
    await expect(card.getByText(label, { exact: true })).toBeAttached();
  }
  const seen = await wheelUntil(page, async () =>
    card.getByText("The computer room", { exact: true }).evaluate((node) => {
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

test("every stage is a heading that links to its page", async ({ page }) => {
  await page.goto("/");
  const stages = page.locator("[data-scene='stages']");
  const expected = [
    ["Prep-class and Nursery", "/academics/prep-class-and-nursery"],
    ["Primary", "/academics/primary"],
    ["Junior secondary", "/academics/junior-secondary"],
    ["Senior secondary", "/academics/senior-secondary"],
  ];
  for (const [name, href] of expected) {
    await expect(stages.getByRole("heading", { name: new RegExp(`^${name}`), includeHidden: true })).toHaveCount(1);
    await expect(stages.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
});

test("stage buttons give keyboard users a way through the pinned scene", async ({ page }) => {
  await page.goto("/");
  const stages = page.locator("[data-scene='stages']");
  await stages.scrollIntoViewIfNeeded();
  const button = stages.getByRole("button", { name: "Show Junior secondary" });
  await expect(button).toBeVisible({ timeout: 15_000 });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(stages.getByRole("heading", { name: /^Junior secondary/ })).toBeVisible();
  await expect(stages.locator('a[href="/academics/junior-secondary"]')).toBeVisible();
});

test("the photo rail moves with its button and with the arrow key", async ({ page }) => {
  await page.goto("/");
  const rail = page.locator("[data-scene='rail'] [data-rail]");
  await rail.scrollIntoViewIfNeeded();
  const left = () => rail.evaluate((node) => node.scrollLeft);
  expect(await left()).toBe(0);
  await page.locator("[data-scene='rail']").getByRole("button", { name: "Next photos" }).click();
  await expect.poll(left).toBeGreaterThan(100);
  // Let the first smooth scroll settle on its snap point before pressing the key.
  await expect
    .poll(async () => {
      const before = await left();
      await page.waitForTimeout(250);
      return (await left()) === before;
    })
    .toBe(true);
  const afterButton = await left();
  await rail.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(left).toBeGreaterThan(afterButton + 50);
});

test("admission steps are an ordered list of four", async ({ page }) => {
  await page.goto("/");
  const items = page.locator("[data-scene='steps'] ol > li");
  await expect(items).toHaveCount(4);
  await expect(items.first()).toContainText("Visit");
});

test("the news scene stays hidden until there are three items", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Latest news" })).toHaveCount(0);
});

test("the contact card carries the school's details and a labelled form", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("[data-scene='contact']");
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toContainText("info@mannaacademy.sch.ng");
  await expect(contact).toContainText("0802 271 4004");
  await expect(contact.getByLabel("Your name")).toBeVisible();
  await expect(contact.getByLabel("Phone number")).toBeVisible();
  await expect(contact.getByRole("button", { name: "Request a visit" })).toBeVisible();
});

test("the visit form reports missing fields beside them", async ({ page }) => {
  // Reduced motion removes pinning and smooth scrolling, so the button holds still for the click.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const contact = page.locator("[data-scene='contact']");
  await contact.scrollIntoViewIfNeeded();
  await contact.getByRole("button", { name: "Request a visit" }).click();
  await expect(contact.getByText("Enter your name")).toBeVisible();
  await expect(contact.getByText("Enter a phone number we can reach you on")).toBeVisible();
  await expect(contact.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
});

test("when delivery fails the visitor is told, given the phone number, and keeps what they typed", async ({ page }) => {
  // The test server has no SMTP settings, which is exactly the "mail is down" case.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const contact = page.locator("[data-scene='contact']");
  await contact.scrollIntoViewIfNeeded();
  await contact.getByLabel("Your name").fill("Ngozi Eze");
  await contact.getByLabel("Phone number").fill("0809 044 4402");
  await contact.getByRole("button", { name: "Request a visit" }).click();
  const alert = contact.getByRole("alert");
  await expect(alert).toContainText("call the school office on 0802 271 4004");
  await expect(contact.getByLabel("Your name")).toHaveValue("Ngozi Eze");
  await expect(contact.getByRole("button", { name: "Request a visit" })).toBeEnabled();
});
