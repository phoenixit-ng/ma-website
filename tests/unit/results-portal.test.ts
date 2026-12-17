import { describe, expect, it, vi } from "vitest";
import { PortalError, signPortalRequest } from "@/lib/portal/client";
import { fetchPdf, fetchReport, lookupResults } from "@/lib/results/portal";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const base = { baseUrl: "https://portal.example", secret: "s3cret", now: () => 1764115200000 };

const lookupReply = {
  student: { name: "ADA TEST", admissionNo: "MA/000011" },
  results: [{ examId: 4, session: "2026-27", term: "1st Term", title: "1st Term Result", className: "JSS Two" }],
  token: "a".repeat(64),
  expiresAt: "2026-12-17T10:15:00+00:00",
};

describe("lookupResults", () => {
  it("posts the number, date of birth and visitor address, signed", async () => {
    const fetchImpl = vi.fn(async () => json(200, { data: lookupReply }));
    const reply = await lookupResults({ ...base, fetchImpl }, { regNo: "MA/000011", dob: "2012-03-04", clientIp: "10.0.0.1" });
    expect(reply).toEqual(lookupReply);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://portal.example/api/v1/results/lookup");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ regNo: "MA/000011", dob: "2012-03-04", clientIp: "10.0.0.1" });
    const headers = new Headers(init.headers);
    expect(headers.get("x-manna-signature")).toBe(
      signPortalRequest("s3cret", "1764115200000", headers.get("x-manna-request-id")!, "POST", "/api/v1/results/lookup", String(init.body)),
    );
  });

  it("returns null when nothing is found", async () => {
    const fetchImpl = vi.fn(async () => json(404, { error: { code: "not_found", message: "x" } }));
    expect(await lookupResults({ ...base, fetchImpl }, { regNo: "X1", dob: "2012-03-04", clientIp: "1" })).toBeNull();
  });

  it("throws PortalError when the portal cannot be reached", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(lookupResults({ ...base, fetchImpl }, { regNo: "X1", dob: "2012-03-04", clientIp: "1" })).rejects.toBeInstanceOf(PortalError);
  });
});

describe("fetchReport", () => {
  it("posts the token and exam id", async () => {
    const fetchImpl = vi.fn(async () => json(200, { data: { student: { name: "ADA" } } }));
    const card = await fetchReport({ ...base, fetchImpl }, "b".repeat(64), 4);
    expect(card).toEqual({ student: { name: "ADA" } });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://portal.example/api/v1/results/report");
    expect(JSON.parse(String(init.body))).toEqual({ token: "b".repeat(64), examId: 4 });
  });

  it("returns null for a refused token", async () => {
    const fetchImpl = vi.fn(async () => json(404, { error: { code: "not_found" } }));
    expect(await fetchReport({ ...base, fetchImpl }, "b".repeat(64), 4)).toBeNull();
  });
});

describe("fetchPdf", () => {
  it("returns the PDF bytes, signed like any other call", async () => {
    const bytes = new TextEncoder().encode("%PDF-1.4 test");
    const fetchImpl = vi.fn(async () => new Response(bytes, { status: 200, headers: { "Content-Type": "application/pdf" } }));
    const pdf = await fetchPdf({ ...base, fetchImpl }, "c".repeat(64), 4);
    expect(new TextDecoder().decode(pdf!)).toBe("%PDF-1.4 test");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://portal.example/api/v1/results/pdf");
    const headers = new Headers(init.headers);
    expect(headers.get("x-manna-signature")).toBe(
      signPortalRequest("s3cret", "1764115200000", headers.get("x-manna-request-id")!, "POST", "/api/v1/results/pdf", String(init.body)),
    );
  });

  it("returns null when the portal refuses, and never treats JSON as a PDF", async () => {
    const refused = vi.fn(async () => json(404, { error: { code: "not_found" } }));
    expect(await fetchPdf({ ...base, fetchImpl: refused }, "c".repeat(64), 4)).toBeNull();
    const wrongType = vi.fn(async () => json(200, { data: {} }));
    await expect(fetchPdf({ ...base, fetchImpl: wrongType }, "c".repeat(64), 4)).rejects.toBeInstanceOf(PortalError);
  });
});
