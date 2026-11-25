import { randomBytes } from "node:crypto";
import { formatDate } from "@/lib/dates";
import type { SendMail } from "./mail";
import type { ApplicationData, EnquiryData, VisitData } from "./schemas";

export type SubmitResult = { ok: true; reference: string } | { ok: false; reason: "unavailable" | "not-configured" };

type Deps = { sendMail: SendMail; now?: () => Date; random?: () => string };

/**
 * Where form submissions go. Today each one is emailed to the school with a reference. When the
 * portal API exists, these three functions call POST /enquiries and POST /admissions/apply instead
 * and return the portal's own reference; nothing else in the site changes.
 */
export function createSubmitters({ sendMail, now = () => new Date(), random }: Deps) {
  const code = random ?? (() => randomBytes(2).toString("hex").toUpperCase());
  const reference = (kind: "V" | "E" | "A") => {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now()).replaceAll("-", "");
    return `MA-${kind}-${day}-${code()}`;
  };

  async function deliver(subject: string, ref: string, fields: Record<string, string>, replyTo?: string): Promise<SubmitResult> {
    try {
      await sendMail(`${subject} (${ref})`, { Reference: ref, ...fields, Source: "Website" }, replyTo);
      return { ok: true, reference: ref };
    } catch (error) {
      const notConfigured = error instanceof Error && error.name === "MailNotConfiguredError";
      // The cause goes to the server log only. It can contain mailbox details.
      console.error("[forms] delivery failed:", error instanceof Error ? error.message : error);
      return { ok: false, reason: notConfigured ? "not-configured" : "unavailable" };
    }
  }

  return {
    submitVisit: (data: VisitData) =>
      deliver(
        "Visit request",
        reference("V"),
        {
          Name: data.name,
          Phone: data.phone,
          Email: data.email,
          "Interested in": data.sections.join(", "),
          Message: data.message,
        },
        data.email,
      ),

    submitEnquiry: (data: EnquiryData) =>
      deliver(
        `Enquiry: ${data.category}`,
        reference("E"),
        { Name: data.name, Phone: data.phone, Email: data.email, Category: data.category, Message: data.message },
        data.email,
      ),

    submitApplication: (data: ApplicationData) =>
      deliver(
        `Admission application: ${data.firstName} ${data.lastName}, ${data.classApplying}`,
        reference("A"),
        {
          "Child's name": `${data.firstName} ${data.lastName}`,
          "Date of birth": formatDate(data.dob),
          Gender: data.gender,
          "Class applying for": data.classApplying,
          "Parent or guardian": `${data.guardianName} (${data.relationship})`,
          Phone: data.guardianPhone,
          Email: data.guardianEmail,
          "Home address": data.address,
          "Previous school": data.previousSchool,
          Notes: data.notes,
        },
        data.guardianEmail,
      ),
  };
}
