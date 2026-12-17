import type { PortalConfig } from "@/lib/portal/client";
import { clientIp, type GuardVerdict } from "@/lib/forms/guard";
import { fetchPdf, fetchReport, lookupResults } from "./portal";
import { resultLookupSchema } from "./schema";

const OFFICE = "0802 271 4004";
const COOKIE = "ma_results";
const TOKEN_SECONDS = 900;
const MAX_BODY_BYTES = 2_000;

const MESSAGES = {
  notFound: `We could not find a published result for those details. Check the registration number and date of birth, or call the school office on ${OFFICE}. If you have tried several times, wait 15 minutes before trying again.`,
  unavailable: `Results cannot be checked online just now. Please try again later, or call the school office on ${OFFICE}.`,
  expired: "Your search has expired. Please search again.",
  limited: "Too many searches. Please wait a few minutes and try again.",
  badRequest: "We could not read that request.",
};

const PRIVATE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...PRIVATE, ...headers },
  });
}

export type ResultCalls = {
  lookupResults: typeof lookupResults;
  fetchReport: typeof fetchReport;
  fetchPdf: typeof fetchPdf;
};

type Options = {
  portal: PortalConfig | undefined;
  guard: (request: Request, body: Record<string, unknown>) => Promise<GuardVerdict>;
  calls?: ResultCalls;
};

function tokenFrom(request: Request) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) {
      const value = rest.join("=");
      return /^[0-9a-f]{64}$/.test(value) ? value : null;
    }
  }
  return null;
}

function examFrom(request: Request) {
  const value = new URL(request.url).searchParams.get("exam") ?? "";
  return /^\d{1,9}$/.test(value) ? Number(value) : null;
}

/**
 * Route handlers for /api/results/*. The lookup trades a registration number and date of birth for a
 * short-lived portal token, kept in an HttpOnly cookie scoped to these routes; the browser never sees it.
 * Every miss gets the same message so the form cannot be used to find out which numbers exist.
 */
export function createResultHandlers({ portal, guard, calls = { lookupResults, fetchReport, fetchPdf } }: Options) {
  async function lookup(request: Request): Promise<Response> {
    if (!portal) return json(503, { ok: false, message: MESSAGES.unavailable });
    const raw = await request.text();
    let body: unknown = null;
    if (raw.length <= MAX_BODY_BYTES) {
      try {
        body = JSON.parse(raw);
      } catch {
        body = null;
      }
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { ok: false, message: MESSAGES.badRequest });
    const record = body as Record<string, unknown>;

    const verdict = await guard(request, record);
    if (verdict === "bot") return json(404, { ok: false, message: MESSAGES.notFound });
    if (verdict === "limited") return json(429, { ok: false, message: MESSAGES.limited });
    if (verdict === "challenge-failed") return json(400, { ok: false, message: "Please complete the security check and try again." });

    const parsed = resultLookupSchema.safeParse(record);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
      return json(400, { ok: false, errors });
    }

    let found;
    try {
      found = await calls.lookupResults(portal, { regNo: parsed.data.regNo, dob: parsed.data.dob, clientIp: clientIp(request) });
    } catch {
      return json(503, { ok: false, message: MESSAGES.unavailable });
    }
    if (!found) return json(404, { ok: false, message: MESSAGES.notFound });
    return json(
      200,
      { ok: true, student: found.student, results: found.results },
      { "Set-Cookie": `${COOKIE}=${found.token}; HttpOnly; Secure; SameSite=Strict; Path=/api/results; Max-Age=${TOKEN_SECONDS}` },
    );
  }

  async function withToken(request: Request, run: (token: string, examId: number, config: PortalConfig) => Promise<Response>) {
    if (!portal) return json(503, { ok: false, message: MESSAGES.unavailable });
    const token = tokenFrom(request);
    if (!token) return json(401, { ok: false, message: MESSAGES.expired });
    const examId = examFrom(request);
    if (examId === null) return json(400, { ok: false, message: MESSAGES.badRequest });
    try {
      return await run(token, examId, portal);
    } catch {
      return json(503, { ok: false, message: MESSAGES.unavailable });
    }
  }

  async function report(request: Request): Promise<Response> {
    return withToken(request, async (token, examId, config) => {
      const card = await calls.fetchReport(config, token, examId);
      return card ? json(200, { ok: true, card }) : json(401, { ok: false, message: MESSAGES.expired });
    });
  }

  async function pdf(request: Request): Promise<Response> {
    return withToken(request, async (token, examId, config) => {
      const bytes = await calls.fetchPdf(config, token, examId);
      if (!bytes) return json(401, { ok: false, message: MESSAGES.expired });
      return new Response(bytes, {
        status: 200,
        headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="report-card.pdf"', ...PRIVATE },
      });
    });
  }

  return { lookup, report, pdf };
}
