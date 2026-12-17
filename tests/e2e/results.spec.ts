import { expect, test, type Page } from "@playwright/test";

// The portal is not configured in end-to-end runs, so the browser's calls to /api/results/* are
// answered here. One test leaves them alone to check the real route's "unavailable" reply.

const card = {
  school: { name: "Test School", address: "Test address", established: "" },
  student: { name: "ADA TEST", admissionNo: "T/0001", rollNo: "", dob: "", fatherName: "", motherName: "" },
  exam: { id: 12, title: "First Term Result", term: "1st Term", session: "2026-27", className: "JSS Two", sectionName: "A" },
  columns: [
    { code: "ca1", name: "1st CA", max: 20 },
    { code: "ca2", name: "2nd CA", max: 20 },
    { code: "exam", name: "Exam", max: 60 },
  ],
  subjects: Array.from({ length: 12 }, (_, index) => ({
    no: index + 1,
    name: `Subject number ${index + 1} with a long name`,
    optional: false,
    cells: { ca1: "15", ca2: "16", exam: "48" },
    total: "79",
    remark: "Very Good",
  })),
  totals: { obtainable: "1200", obtained: "948", average: "79.00" },
  ratings: [{ group: "Affective", items: [{ name: "Punctuality", value: 5 }] }],
  remarks: {
    teacher: { comment: "A steady term.", name: "Class Teacher", date: "2026-12-12" },
    principal: { comment: "Keep it up.", name: "Principal", date: "2026-12-13" },
  },
  images: { logoLeft: null, logoRight: null, photo: null, teacherSignature: null, principalSignature: null },
};

async function mockPortal(page: Page, lookupStatus = 200) {
  await page.route("**/api/results/lookup", (route) =>
    lookupStatus === 200
      ? route.fulfill({
          json: {
            ok: true,
            student: { name: "ADA TEST", admissionNo: "T/0001" },
            results: [{ examId: 12, session: "2026-27", term: "1st Term", title: "First Term Result", className: "JSS Two" }],
          },
        })
      : route.fulfill({
          status: lookupStatus,
          json: {
            ok: false,
            message:
              "We could not find a published result for those details. Check the registration number and date of birth, or call the school office on 0802 271 4004.",
          },
        }),
  );
  await page.route("**/api/results/report?exam=12", (route) => route.fulfill({ json: { ok: true, card } }));
}

async function search(page: Page) {
  await page.getByLabel("Registration number").fill("T/0001");
  await page.getByLabel("Date of birth").fill("2013-05-06");
  await page.getByRole("button", { name: "Check results" }).click();
}

test("the results page is reachable from the header and kept out of search engines", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("header").first().getByRole("link", { name: "Check results" })).toHaveAttribute("href", "/results");
  await page.goto("/results");
  await expect(page).toHaveURL(/\/results$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("the old results address opens the new page", async ({ page }) => {
  await page.goto("/profiles");
  await expect(page).toHaveURL(/\/results$/);
});

test("checks the fields before searching", async ({ page }) => {
  await page.goto("/results");
  await page.getByRole("button", { name: "Check results" }).click();
  await expect(page.getByText("Enter the registration number.")).toBeVisible();
  await expect(page.getByText("Enter the date of birth.")).toBeVisible();
});

test("finds a result, opens the card and offers the PDF", async ({ page }) => {
  await mockPortal(page);
  await page.goto("/results");
  await search(page);
  await expect(page.getByRole("heading", { name: "ADA TEST" })).toBeVisible();
  await page.getByRole("button", { name: "View result" }).click();
  await expect(page.getByRole("region", { name: "Subject scores" })).toContainText("Subject number 12");
  await expect(page.getByText("A steady term.")).toBeVisible();
  await page.route("**/api/results/pdf?exam=12", (route) =>
    route.fulfill({ body: "%PDF-1.4", headers: { "Content-Type": "application/pdf" } }),
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the PDF" }).click();
  expect((await download).suggestedFilename()).toBe("report-card.pdf");
  await page.getByRole("button", { name: "Back to the list" }).click();
  await expect(page.getByRole("button", { name: "View result" })).toBeVisible();
});

test("an expired search sends the parent back to the form instead of saving a broken file", async ({ page }) => {
  await mockPortal(page);
  await page.route("**/api/results/pdf?exam=12", (route) =>
    route.fulfill({ status: 401, json: { ok: false, message: "Your search has expired. Please search again." } }),
  );
  await page.goto("/results");
  await search(page);
  await page.getByRole("button", { name: "View result" }).click();
  await page.getByRole("button", { name: "Download the PDF" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Your search has expired");
  await expect(page.getByLabel("Registration number")).toBeVisible();
});

test("shows the office number when nothing is found", async ({ page }) => {
  await mockPortal(page, 404);
  await page.goto("/results");
  await search(page);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("0802 271 4004");
});

test("says results are unavailable when the portal is not set up", async ({ page }) => {
  await page.goto("/results");
  await search(page);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("cannot be checked online just now");
});

test("on a phone the grade table scrolls inside its box, not the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockPortal(page);
  await page.goto("/results");
  await search(page);
  await page.getByRole("button", { name: "View result" }).click();
  const table = page.getByRole("region", { name: "Subject scores" });
  await expect(table).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const scrolls = await table.evaluate((node) => node.scrollWidth > node.clientWidth);
  expect(scrolls).toBe(true);
});
