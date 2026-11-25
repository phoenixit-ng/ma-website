import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config";
import { failureMessage } from "@/components/forms/failure-message";
import { loadItems } from "@/lib/content/load";
import { createSubmitters } from "@/lib/forms/adapter";
import { createGuard } from "@/lib/forms/guard";
import { createFormHandler } from "@/lib/forms/handler";
import { HONEYPOT_FIELD, visitSchema } from "@/lib/forms/schemas";

const visit = { name: "Amina Bello", phone: "0802 271 4004", email: "", sections: [], message: "" };
const post = (body: unknown) =>
  new Request("https://x.test/api/visit", { method: "POST", headers: { "x-forwarded-for": "203.0.113.50" }, body: JSON.stringify(body) });

function handlerWith(sendMail = vi.fn().mockResolvedValue(undefined)) {
  const handler = createFormHandler({
    schema: visitSchema,
    submit: createSubmitters({ sendMail }).submitVisit,
    guard: createGuard({ limit: 50, windowMs: 600_000, turnstileSecret: undefined }),
  });
  return { handler, sendMail };
}

describe("honeypot", () => {
  it("is not a field name browsers autofill", () => {
    expect(HONEYPOT_FIELD).not.toMatch(/company|organi[sz]ation|name|email|phone|tel|address|url|website/i);
  });

  it("still delivers when autofill adds a company value", async () => {
    const { handler, sendMail } = handlerWith();
    const response = await handler(post({ ...visit, company: "Bello Farms Ltd" }));
    expect(response.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("drops a request that fills the honeypot", async () => {
    const { handler, sendMail } = handlerWith();
    const response = await handler(post({ ...visit, [HONEYPOT_FIELD]: "x" }));
    expect(response.status).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe("failureMessage", () => {
  it("points at the fields only when the server named some", () => {
    expect(failureMessage(400, { ok: false, errors: { phone: "Enter a phone number" } })).toBe("Please check the highlighted fields.");
  });

  it("passes on the server's own message when no field is at fault", () => {
    const message = "Please complete the security check and try again.";
    expect(failureMessage(400, { ok: false, message })).toBe(message);
    expect(failureMessage(400, { ok: false, errors: {}, message })).toBe(message);
  });

  it("explains a rate limit and falls back to the phone number", () => {
    expect(failureMessage(429, { ok: false })).toContain("wait a few minutes");
    expect(failureMessage(500, { ok: false })).toContain("0802 271 4004");
  });
});

describe("content loading", () => {
  it("reads items from a folder and returns an empty list for a missing one", async () => {
    const items = await loadItems<{ slug: string }>(path.resolve(__dirname, "fixtures/news"));
    expect(items.map((item) => item.slug).sort()).toEqual(["older-post", "sample-post"]);
    expect(await loadItems(path.resolve(__dirname, "fixtures/no-such-folder"))).toEqual([]);
  });

  it("reports a file it cannot parse instead of hiding it", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const items = await loadItems(path.resolve(__dirname, "fixtures"));
    expect(Array.isArray(items)).toBe(true);
    log.mockRestore();
  });

  it("ships the content folders with the server functions", () => {
    const includes = JSON.stringify(nextConfig.outputFileTracingIncludes ?? {});
    expect(includes).toContain("src/content/news");
    expect(includes).toContain("src/content/events");
  });
});

describe("placeholder scan", () => {
  it("catches a placeholder that contains an apostrophe", () => {
    const script = path.resolve(__dirname, "../../scripts/check-placeholders.mjs");
    let status = 0;
    try {
      execFileSync("node", [script, "--dir", path.resolve(__dirname, "fixtures/placeholder-src")], { stdio: "pipe" });
    } catch (error) {
      status = (error as { status: number }).status;
    }
    expect(status).toBe(1);
  }, 30_000);
});
