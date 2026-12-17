import { describe, expect, it, vi } from "vitest";
import { PortalError } from "@/lib/portal/client";
import { createGuard } from "@/lib/forms/guard";
import { createResultHandlers, type ResultCalls } from "@/lib/results/handlers";
import { resultLookupSchema } from "@/lib/results/schema";

const TOKEN = "f".repeat(64);
const config = { baseUrl: "https://portal.example", secret: "s" };
const found = {
  student: { name: "ADA TEST", admissionNo: "MA/000011" },
  results: [{ examId: 12, session: "2026-27", term: "1st Term", title: "1st Term Result", className: "JSS Two" }],
  token: TOKEN,
  expiresAt: "2026-12-17T10:15:00+00:00",
};

function calls(overrides: Partial<ResultCalls> = {}): ResultCalls {
  return {
    lookupResults: vi.fn(async () => found),
    fetchReport: vi.fn(async () => ({ student: { name: "ADA TEST" } }) as never),
    fetchPdf: vi.fn(async () => new TextEncoder().encode("%PDF-1.4").buffer as ArrayBuffer),
    ...overrides,
  };
}

function setup(overrides: Partial<ResultCalls> = {}, portal: typeof config | null = config, limit = 10) {
  const c = calls(overrides);
  const handlers = createResultHandlers({
    portal: portal ?? undefined,
    guard: createGuard({ limit, windowMs: 600_000, turnstileSecret: undefined }),
    calls: c,
  });
  return { ...handlers, calls: c };
}

const post = (body: unknown) =>
  new Request("https://www.mannaacademy.sch.ng/api/results/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.9" },
    body: JSON.stringify(body),
  });

const get = (path: string, cookie?: string) =>
  new Request(`https://www.mannaacademy.sch.ng${path}`, { headers: cookie ? { cookie } : {} });

const valid = { regNo: "MA/000011", dob: "2012-03-04", mx_trap: "" };

function expectPrivate(response: Response) {
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(response.headers.get("x-robots-tag")).toBe("noindex");
}

describe("result lookup schema", () => {
  it("accepts a number and a real past date", () => {
    expect(resultLookupSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an empty number, a long number, a made-up date and a future date", () => {
    expect(resultLookupSchema.safeParse({ ...valid, regNo: "  " }).error?.issues[0].message).toBe("Enter the registration number.");
    expect(resultLookupSchema.safeParse({ ...valid, regNo: "9".repeat(41) }).success).toBe(false);
    expect(resultLookupSchema.safeParse({ ...valid, dob: "2012-02-30" }).error?.issues[0].message).toBe("Enter the date of birth.");
    expect(resultLookupSchema.safeParse({ ...valid, dob: "2999-01-01" }).success).toBe(false);
  });
});

describe("lookup", () => {
  it("returns the student and results and keeps the token in an HttpOnly cookie only", async () => {
    const { lookup, calls: c } = setup();
    const response = await lookup(post(valid));
    expect(response.status).toBe(200);
    expectPrivate(response);
    const text = await response.text();
    expect(text).not.toContain(TOKEN);
    expect(JSON.parse(text)).toEqual({ ok: true, student: found.student, results: found.results });
    const cookie = response.headers.get("set-cookie")!;
    expect(cookie).toContain(`ma_results=${TOKEN}`);
    for (const part of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/api/results", "Max-Age=900"]) expect(cookie).toContain(part);
    expect(c.lookupResults).toHaveBeenCalledWith(config, { regNo: "MA/000011", dob: "2012-03-04", clientIp: "203.0.113.9" });
  });

  it("gives one message for every kind of miss", async () => {
    const { lookup } = setup({ lookupResults: vi.fn(async () => null) });
    const response = await lookup(post(valid));
    expect(response.status).toBe(404);
    expectPrivate(response);
    expect(await response.json()).toEqual({
      ok: false,
      message:
        "We could not find a published result for those details. Check the registration number and date of birth, or call the school office on 0802 271 4004. If you have tried several times, wait 15 minutes before trying again.",
    });
  });

  it("returns field errors for bad input without calling the portal", async () => {
    const { lookup, calls: c } = setup();
    const response = await lookup(post({ ...valid, dob: "04/03/2012" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ ok: false, errors: { dob: "Enter the date of birth." } });
    expect(c.lookupResults).not.toHaveBeenCalled();
  });

  it("slows down repeated searches from one address", async () => {
    const { lookup } = setup({}, config, 1);
    await lookup(post(valid));
    const response = await lookup(post(valid));
    expect(response.status).toBe(429);
  });

  it("says the service is unavailable when the portal is not set up or not answering", async () => {
    const offline = await setup({}, null).lookup(post(valid));
    expect(offline.status).toBe(503);
    expect((await offline.json()).message).toContain("0802 271 4004");
    const failing = await setup({ lookupResults: vi.fn(async () => Promise.reject(new PortalError(0, "network"))) }).lookup(post(valid));
    expect(failing.status).toBe(503);
  });

  it("answers a filled honeypot like a miss", async () => {
    const { lookup, calls: c } = setup();
    const response = await lookup(post({ ...valid, mx_trap: "x" }));
    expect(response.status).toBe(404);
    expect(c.lookupResults).not.toHaveBeenCalled();
  });
});

describe("report and pdf", () => {
  it("need the cookie", async () => {
    const { report, pdf } = setup();
    const noCookie = await report(get("/api/results/report?exam=12"));
    expect(noCookie.status).toBe(401);
    expectPrivate(noCookie);
    expect((await pdf(get("/api/results/pdf?exam=12"))).status).toBe(401);
    expect((await report(get("/api/results/report?exam=12", "ma_results=short"))).status).toBe(401);
  });

  it("return the card for the cookie's token", async () => {
    const { report, calls: c } = setup();
    const response = await report(get("/api/results/report?exam=12", `other=1; ma_results=${TOKEN}`));
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(await response.json()).toEqual({ ok: true, card: { student: { name: "ADA TEST" } } });
    expect(c.fetchReport).toHaveBeenCalledWith(config, TOKEN, 12);
  });

  it("treat a refused token as an expired search", async () => {
    const { report } = setup({ fetchReport: vi.fn(async () => null) });
    const response = await report(get("/api/results/report?exam=12", `ma_results=${TOKEN}`));
    expect(response.status).toBe(401);
    expect((await response.json()).message).toBe("Your search has expired. Please search again.");
  });

  it("sends the PDF as a download", async () => {
    const { pdf } = setup();
    const response = await pdf(get("/api/results/pdf?exam=12", `ma_results=${TOKEN}`));
    expect(response.status).toBe(200);
    expectPrivate(response);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    expect(response.headers.get("content-disposition")).toBe('attachment; filename="report-card.pdf"');
    expect(new TextDecoder().decode(await response.arrayBuffer())).toBe("%PDF-1.4");
  });

  it("rejects a missing or bad exam number", async () => {
    const { report } = setup();
    expect((await report(get("/api/results/report?exam=abc", `ma_results=${TOKEN}`))).status).toBe(400);
  });
});
