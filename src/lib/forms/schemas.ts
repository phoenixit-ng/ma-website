import { z } from "zod";

// Shared by the forms in the browser and the route handlers on the server, so both give the
// same messages. Field names follow the portal's records where one exists.

export const SCHOOL_SECTIONS = ["Prep-class", "Nursery", "Primary", "Secondary"] as const;

const PHONE = /^\+?\d[\d\s-]{8,16}\d$/;

const name = (message: string) => z.string().trim().min(2, message).max(120, "Use 120 characters or fewer");
const phone = z
  .string()
  .trim()
  .refine((value) => PHONE.test(value) && value.replace(/\D/g, "").length >= 10, "Enter a phone number we can reach you on");
const optionalEmail = z
  .string()
  .trim()
  .max(160, "Use 160 characters or fewer")
  .refine((value) => value === "" || z.email().safeParse(value).success, "Enter an email address like name@example.com");
const message = (limit = 5000) => z.string().trim().max(limit, `Use ${limit.toLocaleString("en-GB")} characters or fewer`);

/**
 * The honeypot: left empty by people, filled in by scripts. A value here means the request is dropped
 * quietly. The name is deliberately meaningless, because browsers autofill fields called "company",
 * "website" and the like, which would silently discard a real parent's form.
 */
export const HONEYPOT_FIELD = "mx_trap";

const honeypot = z.string().max(200).optional().default("");

export const visitSchema = z.object({
  name: name("Enter your name"),
  phone,
  email: optionalEmail,
  sections: z.array(z.enum(SCHOOL_SECTIONS)).max(SCHOOL_SECTIONS.length),
  message: message(),
  [HONEYPOT_FIELD]: honeypot,
});

export type VisitInput = z.input<typeof visitSchema>;
export type VisitData = z.output<typeof visitSchema>;

export const ENQUIRY_CATEGORIES = ["Admissions", "Fees", "General enquiry", "ICT support", "Complaint"] as const;

export const enquirySchema = z
  .object({
    name: name("Enter your name"),
    phone: z.string().trim().max(24),
    email: optionalEmail,
    category: z.enum(ENQUIRY_CATEGORIES, "Choose what your enquiry is about"),
    message: z.string().trim().min(10, "Write your message").max(5000, "Use 5,000 characters or fewer"),
    [HONEYPOT_FIELD]: honeypot,
  })
  .superRefine((value, context) => {
    const hasPhone = value.phone !== "" && PHONE.test(value.phone);
    if (value.phone !== "" && !hasPhone) {
      context.addIssue({ code: "custom", path: ["phone"], message: "Enter a phone number we can reach you on" });
    } else if (!hasPhone && value.email === "") {
      context.addIssue({ code: "custom", path: ["phone"], message: "Enter a phone number or an email address so we can reply" });
    }
  });

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryData = z.output<typeof enquirySchema>;

// Each name maps to a portal class in ma-portal application/config/website_api.php (confirmed 26 November 2026).
export const ENTRY_CLASSES = [
  "Crèche",
  "Prep-class",
  "Pre-nursery",
  "Nursery 1",
  "Nursery 2",
  "Basic 1",
  "Basic 2",
  "Basic 3",
  "Basic 4",
  "Basic 5",
  "Basic 6",
  "Basic 7 (JSS 1)",
  "Basic 8 (JSS 2)",
  "Basic 9 (JSS 3)",
  "SS 1",
  "SS 2",
  "SS 3",
] as const;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

// Field names follow Smart School's online admission record (firstname, lastname, dob, gender,
// class, guardian_name, guardian_relation, guardian_phone, guardian_email, guardian_address,
// previous_school, note). Documents are not collected here: private files belong in the portal.
export const applicationSchema = z.object({
  firstName: name("Enter the child's first name"),
  lastName: name("Enter the child's surname"),
  dob: z
    .string()
    .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)), "Enter the date of birth")
    .refine((value) => value <= today(), "The date of birth cannot be in the future"),
  gender: z.enum(["Female", "Male"], "Choose one"),
  classApplying: z.enum(ENTRY_CLASSES, "Choose a class"),
  guardianName: name("Enter the parent or guardian's name"),
  relationship: z.enum(["Mother", "Father", "Guardian"], "Choose one"),
  guardianPhone: phone,
  guardianEmail: optionalEmail,
  address: z.string().trim().min(5, "Enter your home address").max(300, "Use 300 characters or fewer"),
  previousSchool: z.string().trim().max(160, "Use 160 characters or fewer"),
  notes: message(2000),
  consent: z.literal(true, "Tick the box to confirm the details are correct"),
  [HONEYPOT_FIELD]: honeypot,
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationData = z.output<typeof applicationSchema>;
