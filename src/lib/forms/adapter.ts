import { randomBytes, randomUUID } from "node:crypto";
import { formatDate } from "@/lib/dates";
import { PortalError, portalRequest, type PortalConfig } from "@/lib/portal/client";
import type { SendMail } from "./mail";
import { HONEYPOT_FIELD, type ApplicationData, type EnquiryData, type VisitData } from "./schemas";

export type SubmitResult = { ok: true; reference: string } | { ok: false; reason: "unavailable" | "not-configured" };

type Deps = { sendMail: SendMail; portal?: PortalConfig; now?: () => Date; random?: () => string };

type PortalTarget = { path: "/api/v1/enquiries" | "/api/v1/admissions/apply"; body: Record<string, unknown>; savedIn: string };

/**
 * Where form submissions go. With the portal configured, each one is saved there first (Front Office
 * enquiries or Online Admission) and the school gets a short email notice. If the portal cannot take
 * it, for any reason, the full submission is emailed instead, so nothing a parent sends is lost.
 */
export function createSubmitters({ sendMail, portal, now = () => new Date(), random }: Deps) {
  const code = random ?? (() => randomBytes(2).toString("hex").toUpperCase());
  const reference = (kind: "V" | "E" | "A") => {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now()).replaceAll("-", "");
    return `MA-${kind}-${day}-${code()}`;
  };

  async function email(subject: string, ref: string, fields: Record<string, string>, replyTo?: string): Promise<SubmitResult> {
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

  /** The portal's reply data, or undefined when the submission should go by email instead. */
  async function saveInPortal(target: PortalTarget): Promise<Record<string, unknown> | undefined> {
    if (!portal) return undefined;
    const idempotencyKey = randomUUID();
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const reply = await portalRequest<Record<string, unknown>>(portal, "POST", target.path, { body: target.body, idempotencyKey });
        return reply.data;
      } catch (error) {
        const status = error instanceof PortalError ? error.status : 0;
        const code = error instanceof PortalError ? error.code : "unknown";
        if (status === 422 && error instanceof PortalError) {
          // Field names only: values are a parent's personal details.
          console.error(`[forms] portal rejected ${target.path}: ${Object.keys(error.fields ?? {}).join(", ") || code}`);
          return undefined;
        }
        const retryable = (status === 0 || status >= 500) && code !== "writes_disabled";
        if (!retryable || attempt === 2) {
          console.error(`[forms] portal unavailable for ${target.path}: ${status} ${code}`);
          return undefined;
        }
      }
    }
    return undefined;
  }

  async function submit(
    subject: string,
    ref: string,
    fields: Record<string, string>,
    replyTo: string | undefined,
    target: PortalTarget,
  ): Promise<SubmitResult> {
    const saved = await saveInPortal(target);
    if (!saved) return email(subject, ref, fields, replyTo);

    const notice: Record<string, string> = { ...fields, "Saved in the portal": target.savedIn };
    if (typeof saved.portalReference === "string") notice["Portal reference number"] = saved.portalReference;
    try {
      await sendMail(`${subject} (${ref})`, { Reference: ref, ...notice, Source: "Website" }, replyTo);
    } catch (error) {
      // The record is safe in the portal; a missed notice must not fail the parent's submission.
      console.error("[forms] notice email failed:", error instanceof Error ? error.message : error);
    }
    return { ok: true, reference: ref };
  }

  return {
    submitVisit: (data: VisitData) => {
      const ref = reference("V");
      return submit(
        "Visit request",
        ref,
        { Name: data.name, Phone: data.phone, Email: data.email, "Interested in": data.sections.join(", "), Message: data.message },
        data.email,
        {
          path: "/api/v1/enquiries",
          savedIn: "Front Office > Enquiry",
          body: { kind: "visit", reference: ref, name: data.name, phone: data.phone, email: data.email, sections: data.sections, message: data.message },
        },
      );
    },

    submitEnquiry: (data: EnquiryData) => {
      const ref = reference("E");
      return submit(
        `Enquiry: ${data.category}`,
        ref,
        { Name: data.name, Phone: data.phone, Email: data.email, Category: data.category, Message: data.message },
        data.email,
        {
          path: "/api/v1/enquiries",
          savedIn: "Front Office > Enquiry",
          body: { kind: "enquiry", reference: ref, name: data.name, phone: data.phone, email: data.email, category: data.category, message: data.message },
        },
      );
    },

    submitApplication: (data: ApplicationData) => {
      const ref = reference("A");
      const { [HONEYPOT_FIELD]: _trap, ...fields } = data;
      return submit(
        `Admission application: ${data.firstName} ${data.lastName}, ${data.classApplying}`,
        ref,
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
        { path: "/api/v1/admissions/apply", savedIn: "Online Admission", body: { ...fields, reference: ref } },
      );
    },
  };
}
