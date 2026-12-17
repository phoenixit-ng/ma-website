import { z } from "zod";
import { HONEYPOT_FIELD } from "@/lib/forms/schemas";

// Shared by the results form in the browser and the lookup route, so both give the same messages.

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isPastDate(value: string) {
  const match = DATE.exec(value);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const real = date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 && date.getUTCDate() === Number(match[3]);
  return real && Number(match[1]) >= 1990 && date.getTime() <= Date.now();
}

export const resultLookupSchema = z.object({
  regNo: z.string().trim().min(1, "Enter the registration number.").max(40, "Enter the registration number."),
  dob: z.string().trim().refine(isPastDate, "Enter the date of birth."),
  [HONEYPOT_FIELD]: z.string().max(200).optional().default(""),
});

export type ResultLookupInput = z.input<typeof resultLookupSchema>;
export type ResultLookupData = z.output<typeof resultLookupSchema>;
