import { HONEYPOT_FIELD } from "./schemas";

export type GuardVerdict = "ok" | "bot" | "limited" | "challenge-failed";

type GuardOptions = {
  limit: number;
  windowMs: number;
  /** When set, a Turnstile token is required and checked. */
  turnstileSecret: string | undefined;
  verifyTurnstile?: (token: string, ip: string) => Promise<boolean>;
  now?: () => number;
};

async function verifyWithCloudflare(secret: string, token: string, ip: string): Promise<boolean> {
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    return ((await response.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Three checks before a submission is accepted: a honeypot field, a per-address rate limit and,
 * when configured, Cloudflare Turnstile. The rate limit lives in memory, so on serverless hosting
 * it holds per running instance; Turnstile is the stronger control once its keys are set.
 */
export function createGuard({ limit, windowMs, turnstileSecret, verifyTurnstile, now = Date.now }: GuardOptions) {
  const hits = new Map<string, number[]>();

  return async function guard(request: Request, body: Record<string, unknown>): Promise<GuardVerdict> {
    const trap = body[HONEYPOT_FIELD];
    if (typeof trap === "string" && trap.trim() !== "") return "bot";

    const ip = clientIp(request);
    const cutoff = now() - windowMs;
    const recent = (hits.get(ip) ?? []).filter((time) => time > cutoff);
    if (recent.length >= limit) {
      hits.set(ip, recent);
      return "limited";
    }
    recent.push(now());
    hits.set(ip, recent);
    if (hits.size > 5000) {
      for (const [key, times] of hits) if (times.every((time) => time <= cutoff)) hits.delete(key);
    }

    if (turnstileSecret) {
      const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
      const verify = verifyTurnstile ?? ((value: string, address: string) => verifyWithCloudflare(turnstileSecret, value, address));
      if (!token || !(await verify(token, ip))) return "challenge-failed";
    }
    return "ok";
  };
}
