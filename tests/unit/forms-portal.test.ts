import { describe, expect, it, vi } from "vitest";
import { createSubmitters } from "@/lib/forms/adapter";
import { applicationSchema, enquirySchema, ENTRY_CLASSES, visitSchema } from "@/lib/forms/schemas";

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const enquiry = enquirySchema.parse({
  name: "Ibrahim Musa",
  phone: "0802 271 4004",
  email: "ibrahim@example.com",
  category: "Fees",
  message: "When is the second instalment due?",
});
const visit = visitSchema.parse({ name: "Amina Bello", phone: "0802 271 4004", email: "", sections: ["Primary"], message: "" });
const application = applicationSchema.parse({
  firstName: "Chidi",
  lastName: "Okafor",
  dob: "2018-04-09",
  gender: "Male",
  classApplying: "Nursery 1",
  guardianName: "Ada Okafor",
  relationship: "Mother",
  guardianPhone: "0802 271 4004",
  guardianEmail: "",
  address: "12 Example Road, Kaduna",
  previousSchool: "",
  notes: "",
  consent: true,
});

function setup(fetchImpl: (url: string, init: RequestInit) => Promise<Response>) {
  const sendMail = vi.fn().mockResolvedValue(undefined);
  const fetchMock = vi.fn(fetchImpl);
  const submitters = createSubmitters({
    sendMail,
    now: () => new Date("2026-11-26T10:00:00Z"),
    random: () => "AB12",
    portal: { baseUrl: "https://portal.example", secret: "s3cret", fetchImpl: fetchMock as unknown as typeof fetch },
  });
  const bodyOf = (call: number) => JSON.parse(String((fetchMock.mock.calls[call][1] as RequestInit).body));
  const keyOf = (call: number) => new Headers((fetchMock.mock.calls[call][1] as RequestInit).headers).get("idempotency-key");
  return { submitters, sendMail, fetchMock, bodyOf, keyOf };
}

describe("forms with the portal", () => {
  it("saves an enquiry in the portal and sends the school a short notice", async () => {
    const { submitters, sendMail, fetchMock, bodyOf } = setup(async () => reply(201, { data: { reference: "MA-E-20261126-AB12" } }));
    expect(await submitters.submitEnquiry(enquiry)).toEqual({ ok: true, reference: "MA-E-20261126-AB12" });
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://portal.example/api/v1/enquiries");
    expect(bodyOf(0)).toEqual({
      kind: "enquiry",
      reference: "MA-E-20261126-AB12",
      name: "Ibrahim Musa",
      phone: "0802 271 4004",
      email: "ibrahim@example.com",
      category: "Fees",
      message: "When is the second instalment due?",
    });
    expect(sendMail).toHaveBeenCalledTimes(1);
    const [subject, fields] = sendMail.mock.calls[0];
    expect(subject).toContain("MA-E-20261126-AB12");
    expect(fields["Saved in the portal"]).toBe("Front Office > Enquiry");
  });

  it("sends a visit request as an enquiry of kind visit", async () => {
    const { submitters, bodyOf } = setup(async () => reply(201, { data: { reference: "MA-V-20261126-AB12" } }));
    await submitters.submitVisit(visit);
    expect(bodyOf(0)).toMatchObject({ kind: "visit", reference: "MA-V-20261126-AB12", sections: ["Primary"] });
  });

  it("sends an application without the spam-trap field and reports the portal number to the school", async () => {
    const { submitters, sendMail, fetchMock, bodyOf } = setup(async () =>
      reply(201, { data: { reference: "MA-A-20261126-AB12", portalReference: "482913" } }),
    );
    expect(await submitters.submitApplication(application)).toEqual({ ok: true, reference: "MA-A-20261126-AB12" });
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://portal.example/api/v1/admissions/apply");
    expect(bodyOf(0)).toMatchObject({ reference: "MA-A-20261126-AB12", classApplying: "Nursery 1", consent: true });
    expect(Object.keys(bodyOf(0))).not.toContain("mx_trap");
    expect(sendMail.mock.calls[0][1]["Portal reference number"]).toBe("482913");
  });

  it("retries once with the same key, then falls back to the full email", async () => {
    const { submitters, sendMail, fetchMock, keyOf } = setup(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await submitters.submitEnquiry(enquiry)).toEqual({ ok: true, reference: "MA-E-20261126-AB12" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(keyOf(0)).toBe(keyOf(1));
    expect(keyOf(0)).toMatch(/^[0-9a-f-]{36}$/);
    const [, fields] = sendMail.mock.calls[0];
    expect(fields.Message).toBe("When is the second instalment due?");
    expect(fields["Saved in the portal"]).toBeUndefined();
  });

  it("falls back to email without retrying when saving is switched off", async () => {
    const { submitters, sendMail, fetchMock } = setup(async () => reply(503, { error: { code: "writes_disabled" } }));
    expect((await submitters.submitEnquiry(enquiry)).ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0][1].Message).toBe("When is the second instalment due?");
  });

  it("falls back on a validation mismatch and logs field names only", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { submitters, sendMail } = setup(async () => reply(422, { error: { code: "validation", fields: { email: "Too long" } } }));
    expect((await submitters.submitEnquiry(enquiry)).ok).toBe(true);
    expect(sendMail).toHaveBeenCalledTimes(1);
    const logged = error.mock.calls.flat().join(" ");
    expect(logged).toContain("email");
    expect(logged).not.toContain("ibrahim@example.com");
    error.mockRestore();
  });

  it("keeps the submission when the notice email fails", async () => {
    const { submitters, sendMail } = setup(async () => reply(201, { data: { reference: "MA-E-20261126-AB12" } }));
    sendMail.mockRejectedValueOnce(new Error("smtp down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await submitters.submitEnquiry(enquiry)).toEqual({ ok: true, reference: "MA-E-20261126-AB12" });
  });
});

describe("classes", () => {
  it("offers the classes the school confirmed", () => {
    expect(ENTRY_CLASSES.slice(0, 5)).toEqual(["Crèche", "Prep-class", "Pre-nursery", "Nursery 1", "Nursery 2"]);
    expect(ENTRY_CLASSES).not.toContain("Nursery");
    expect(ENTRY_CLASSES).toContain("SS 3");
  });
});
