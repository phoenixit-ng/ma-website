import type { z } from "zod";
import type { SubmitResult } from "./adapter";
import type { GuardVerdict } from "./guard";

const MAX_BODY_BYTES = 20_000;
const OFFICE = "0802 271 4004";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

type Options<Schema extends z.ZodType> = {
  schema: Schema;
  submit: (data: z.output<Schema>) => Promise<SubmitResult>;
  guard: (request: Request, body: Record<string, unknown>) => Promise<GuardVerdict>;
};

/**
 * Builds a POST handler for a form: size and JSON checks, spam guard, validation with the same
 * schema the form uses, then delivery. Replies never include internal error details.
 */
export function createFormHandler<Schema extends z.ZodType>({ schema, submit, guard }: Options<Schema>) {
  return async function handle(request: Request): Promise<Response> {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json(400, { ok: false, message: "That message is too long to send." });

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      body = null;
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json(400, { ok: false, message: "We could not read that request." });
    }
    const record = body as Record<string, unknown>;

    const verdict = await guard(request, record);
    // A script that filled the honeypot is told it worked, so it does not learn to avoid the field.
    if (verdict === "bot") return json(200, { ok: true });
    if (verdict === "limited") return json(429, { ok: false, message: "Too many requests. Please wait a few minutes and try again." });
    if (verdict === "challenge-failed") {
      return json(400, { ok: false, message: "Please complete the security check and try again." });
    }

    const parsed = schema.safeParse(record);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "form");
        errors[field] ??= issue.message;
      }
      return json(400, { ok: false, errors });
    }

    const result = await submit(parsed.data);
    if (result.ok) return json(200, { ok: true, reference: result.reference });
    return json(502, {
      ok: false,
      message: `We could not send this just now. Please call the school office on ${OFFICE}, or try again later.`,
    });
  };
}
