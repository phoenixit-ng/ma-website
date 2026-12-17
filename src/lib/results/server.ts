import { createGuard } from "@/lib/forms/guard";
import { portalConfigFromEnv } from "@/lib/portal/client";
import { createResultHandlers } from "./handlers";

// Its own guard, so searching for results does not eat into the enquiry forms' allowance.
const guard = createGuard({ limit: 10, windowMs: 10 * 60 * 1000, turnstileSecret: process.env.TURNSTILE_SECRET || undefined });

export const { lookup, report, pdf } = createResultHandlers({ portal: portalConfigFromEnv(), guard });
