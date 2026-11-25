import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { createSubmitters } from "@/lib/forms/adapter";
import { createGuard } from "@/lib/forms/guard";
import { createFormHandler } from "@/lib/forms/handler";
import { MailNotConfiguredError } from "@/lib/forms/mail";
import { HONEYPOT_FIELD, visitSchema } from "@/lib/forms/schemas";
import { createWebhookVerifier, signWebhook } from "@/lib/revalidate";

const visit = { name: "Amina Bello", phone: "0802 271 4004", email: "amina@example.com", sections: ["Primary"], message: "", company: "" };

function post(body: unknown, ip = "203.0.113.7") {
  return new Request("https://www.mannaacademy.sch.ng/api/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function setup(sendMail = vi.fn().mockResolvedValue(undefined)) {
  const submitters = createSubmitters({ sendMail, now: () => new Date("2026-11-25T10:00:00Z"), random: () => "AB12" });
  const handler = createFormHandler({
    schema: visitSchema,
    submit: submitters.submitVisit,
    guard: createGuard({ limit: 5, windowMs: 10 * 60 * 1000, turnstileSecret: undefined }),
  });
  return { handler, sendMail };
}

describe("form handler", () => {
  it("accepts a valid request, sends it once and returns a reference", async () => {
    const { handler, sendMail } = setup();
    const response = await handler(post(visit));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, reference: "MA-V-20261125-AB12" });
    expect(sendMail).toHaveBeenCalledTimes(1);
    const [subject, fields, replyTo] = sendMail.mock.calls[0];
    expect(subject).toContain("Visit request");
    expect(fields.Name).toBe("Amina Bello");
    expect(fields.Reference).toBe("MA-V-20261125-AB12");
    expect(replyTo).toBe("amina@example.com");
  });

  it("returns field errors and sends nothing when a field is missing", async () => {
    const { handler, sendMail } = setup();
    const response = await handler(post({ ...visit, phone: "" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.ok).toBe(false);
    expect(body.errors.phone).toBe("Enter a phone number we can reach you on");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("rejects an over-long message", async () => {
    const { handler } = setup();
    expect((await handler(post({ ...visit, message: "a".repeat(5001) }))).status).toBe(400);
  });

  it("rejects a body that is not JSON, or is far too large", async () => {
    const { handler } = setup();
    expect((await handler(post("not json"))).status).toBe(400);
    expect((await handler(post({ ...visit, message: "a".repeat(60_000) }))).status).toBe(400);
  });

  it("answers a filled honeypot as if it worked, without sending", async () => {
    const { handler, sendMail } = setup();
    const response = await handler(post({ ...visit, [HONEYPOT_FIELD]: "Acme SEO Ltd" }));
    expect(response.status).toBe(200);
    expect((await response.json()).ok).toBe(true);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("reports a mail failure without leaking the server's error", async () => {
    const { handler } = setup(vi.fn().mockRejectedValue(new Error("535 5.7.8 Authentication failed for info@")));
    const response = await handler(post(visit));
    expect(response.status).toBe(502);
    const text = JSON.stringify(await response.json());
    expect(text).not.toMatch(/535|Authentication|info@/);
    expect(text).toContain("0802 271 4004");
  });

  it("tells the visitor to phone when mail is not configured", async () => {
    const { handler } = setup(vi.fn().mockRejectedValue(new MailNotConfiguredError()));
    const response = await handler(post(visit));
    expect(response.status).toBe(502);
    expect((await response.json()).message).toContain("call the school office");
  });

  it("limits one address to five requests in ten minutes", async () => {
    const { handler, sendMail } = setup();
    for (let i = 0; i < 5; i++) expect((await handler(post(visit, "198.51.100.9"))).status).toBe(200);
    expect((await handler(post(visit, "198.51.100.9"))).status).toBe(429);
    expect((await handler(post(visit, "198.51.100.10"))).status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(6);
  });

  it("checks Turnstile when a secret is set", async () => {
    const verify = vi.fn(async (token: string) => token === "good-token");
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const handler = createFormHandler({
      schema: visitSchema,
      submit: createSubmitters({ sendMail }).submitVisit,
      guard: createGuard({ limit: 5, windowMs: 600_000, turnstileSecret: "secret", verifyTurnstile: verify }),
    });
    expect((await handler(post({ ...visit, turnstileToken: "bad" }))).status).toBe(400);
    expect((await handler(post({ ...visit, turnstileToken: "good-token" }))).status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });
});

describe("revalidation webhook", () => {
  const secret = "test-secret";
  const now = () => 1_800_000_000_000;
  const body = JSON.stringify({ type: "content.published", tags: ["news"] });
  const timestamp = String(now());

  it("accepts a correctly signed, fresh, first-time event", () => {
    const verify = createWebhookVerifier({ secret, now });
    const signature = signWebhook(secret, timestamp, "evt-1", body);
    expect(verify({ signature, timestamp, eventId: "evt-1", rawBody: body })).toBe("ok");
  });

  it("matches the documented signature: HMAC-SHA256 of timestamp.eventId.body, hex", () => {
    const expected = createHmac("sha256", secret).update(`${timestamp}.evt-1.${body}`).digest("hex");
    expect(signWebhook(secret, timestamp, "evt-1", body)).toBe(expected);
  });

  it("refuses a wrong signature or a tampered body", () => {
    const verify = createWebhookVerifier({ secret, now });
    const signature = signWebhook(secret, timestamp, "evt-2", body);
    expect(verify({ signature: "0".repeat(64), timestamp, eventId: "evt-2", rawBody: body })).toBe("unauthorised");
    expect(verify({ signature, timestamp, eventId: "evt-2", rawBody: body + " " })).toBe("unauthorised");
    expect(verify({ signature: "", timestamp, eventId: "evt-2", rawBody: body })).toBe("unauthorised");
  });

  it("refuses a timestamp more than five minutes old or in the future", () => {
    const verify = createWebhookVerifier({ secret, now });
    for (const offset of [-5 * 60_000 - 1, 5 * 60_000 + 1]) {
      const stale = String(now() + offset);
      const signature = signWebhook(secret, stale, "evt-3", body);
      expect(verify({ signature, timestamp: stale, eventId: "evt-3", rawBody: body })).toBe("unauthorised");
    }
  });

  it("refuses an event it has already processed", () => {
    const verify = createWebhookVerifier({ secret, now });
    const signature = signWebhook(secret, timestamp, "evt-4", body);
    expect(verify({ signature, timestamp, eventId: "evt-4", rawBody: body })).toBe("ok");
    expect(verify({ signature, timestamp, eventId: "evt-4", rawBody: body })).toBe("replay");
  });

  it("reports itself unconfigured when no secret is set", () => {
    const verify = createWebhookVerifier({ secret: undefined, now });
    expect(verify({ signature: "x", timestamp, eventId: "evt-5", rawBody: body })).toBe("unconfigured");
  });
});
