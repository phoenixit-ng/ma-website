import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortalError, portalConfigFromEnv, portalRequest, signPortalRequest } from "@/lib/portal/client";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("signing", () => {
  it("matches the portal for the shared vector", () => {
    // Same input as SignatureTest::testMatchesTheWebsiteSignatureForAKnownVector in ma-portal.
    const sig = signPortalRequest("vector-secret", "1764115200000", "vector-id-0001", "post", "/api/v1/enquiries", '{"name":"Ada"}');
    expect(sig).toBe(
      createHmac("sha256", "vector-secret").update('1764115200000.vector-id-0001.POST./api/v1/enquiries.{"name":"Ada"}').digest("hex"),
    );
    expect(sig.slice(0, 8)).toBe("00418392");
  });
});

describe("portalRequest", () => {
  const base = { baseUrl: "https://portal.example", secret: "s3cret", now: () => 1764115200000 };

  it("signs the exact path, query and body it sends", async () => {
    const fetchImpl = vi.fn(async () => json(200, { data: { ok: true } }));
    const result = await portalRequest<{ ok: boolean }>({ ...base, fetchImpl }, "GET", "/api/v1/public/news?page=2&limit=50");
    expect(result.data).toEqual({ ok: true });

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://portal.example/api/v1/public/news?page=2&limit=50");
    const headers = new Headers(init.headers);
    const id = headers.get("x-manna-request-id")!;
    expect(id).toMatch(/^[A-Za-z0-9-]{8,80}$/);
    expect(headers.get("x-manna-timestamp")).toBe("1764115200000");
    expect(headers.get("x-manna-signature")).toBe(
      signPortalRequest("s3cret", "1764115200000", id, "GET", "/api/v1/public/news?page=2&limit=50", ""),
    );
  });

  it("sends JSON bodies with an idempotency key and signs the body", async () => {
    const fetchImpl = vi.fn(async () => json(201, { data: { reference: "MA-E-1" } }));
    await portalRequest({ ...base, fetchImpl }, "POST", "/api/v1/enquiries", { body: { name: "Ada" }, idempotencyKey: "key-12345678" });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(init.body).toBe('{"name":"Ada"}');
    expect(headers.get("idempotency-key")).toBe("key-12345678");
    expect(headers.get("content-type")).toBe("application/json");
    expect(headers.get("x-manna-signature")).toBe(
      signPortalRequest("s3cret", "1764115200000", headers.get("x-manna-request-id")!, "POST", "/api/v1/enquiries", '{"name":"Ada"}'),
    );
  });

  it("passes Next.js cache options through", async () => {
    const fetchImpl = vi.fn(async () => json(200, { data: [] }));
    await portalRequest({ ...base, fetchImpl }, "GET", "/api/v1/public/news", { next: { tags: ["news"], revalidate: 600 } });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit & { next?: unknown }];
    expect(init.next).toEqual({ tags: ["news"], revalidate: 600 });
  });

  it("turns error replies into PortalError with fields", async () => {
    const fetchImpl = vi.fn(async () =>
      json(422, { error: { code: "validation", message: "x", requestId: "r", fields: { phone: "Enter a phone number" } } }),
    );
    const error = await portalRequest({ ...base, fetchImpl }, "POST", "/api/v1/enquiries", { body: {} }).catch((e) => e);
    expect(error).toBeInstanceOf(PortalError);
    expect(error).toMatchObject({ status: 422, code: "validation", fields: { phone: "Enter a phone number" } });
  });

  it("reports a network failure as status 0", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    const error = await portalRequest({ ...base, fetchImpl }, "GET", "/api/v1/public/health").catch((e) => e);
    expect(error).toMatchObject({ status: 0, code: "network" });
  });

  it("reports a reply that is not JSON", async () => {
    const fetchImpl = vi.fn(async () => new Response("<html>502</html>", { status: 502 }));
    const error = await portalRequest({ ...base, fetchImpl }, "GET", "/api/v1/public/health").catch((e) => e);
    expect(error).toMatchObject({ status: 502, code: "bad_response" });
  });
});

describe("portalConfigFromEnv", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("needs both the address and the secret", () => {
    vi.stubEnv("PORTAL_API_URL", "https://portal.example/");
    vi.stubEnv("PORTAL_API_SECRET", "");
    expect(portalConfigFromEnv()).toBeUndefined();
    vi.stubEnv("PORTAL_API_SECRET", "s3cret");
    expect(portalConfigFromEnv()).toEqual({ baseUrl: "https://portal.example", secret: "s3cret" });
  });
});
