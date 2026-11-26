import { portalConfigFromEnv } from "@/lib/portal/client";
import { createSubmitters } from "./adapter";
import { createGuard } from "./guard";
import { createFormHandler } from "./handler";
import { sendMail } from "./mail";
import { applicationSchema, enquirySchema, visitSchema } from "./schemas";

// One guard for all three forms, so the rate limit counts a visitor's requests together.
const guard = createGuard({ limit: 5, windowMs: 10 * 60 * 1000, turnstileSecret: process.env.TURNSTILE_SECRET || undefined });
const submitters = createSubmitters({ sendMail, portal: portalConfigFromEnv() });

export const handleVisit = createFormHandler({ schema: visitSchema, submit: submitters.submitVisit, guard });
export const handleEnquiry = createFormHandler({ schema: enquirySchema, submit: submitters.submitEnquiry, guard });
export const handleApplication = createFormHandler({ schema: applicationSchema, submit: submitters.submitApplication, guard });
