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

/** Left empty by people; filled in by scripts. A value here means the request is dropped quietly. */
const honeypot = z.string().max(200).optional().default("");

export const visitSchema = z.object({
  name: name("Enter your name"),
  phone,
  email: optionalEmail,
  sections: z.array(z.enum(SCHOOL_SECTIONS)).max(SCHOOL_SECTIONS.length),
  message: message(),
  company: honeypot,
});

export type VisitInput = z.input<typeof visitSchema>;
export type VisitData = z.output<typeof visitSchema>;
