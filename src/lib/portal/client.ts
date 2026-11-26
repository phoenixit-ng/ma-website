// Signed calls from the website's server to the portal API (ma-portal, application/controllers/api/V1.php).
// Server only: the secret must never reach the browser, and node:crypto keeps this file out of client bundles.
import { createHmac, randomUUID } from "node:crypto";

export type PortalConfig = {
  baseUrl: string;
  secret: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  now?: () => number;
};

export class PortalError extends Error {
  constructor(
    public status: number,
    public code: string,
    public fields?: Record<string, string>,
  ) {
    super(`portal ${status} ${code}`);
    this.name = "PortalError";
  }
}

/** HMAC-SHA256 over `timestamp.requestId.METHOD.pathWithQuery.body`. The portal's copy is WebsiteApiSignature.php. */
export function signPortalRequest(secret: string, timestamp: string, requestId: string, method: string, pathWithQuery: string, body: string) {
  return createHmac("sha256", secret).update(`${timestamp}.${requestId}.${method.toUpperCase()}.${pathWithQuery}.${body}`).digest("hex");
}

export function portalConfigFromEnv(): PortalConfig | undefined {
  const baseUrl = process.env.PORTAL_API_URL?.replace(/\/+$/, "");
  const secret = process.env.PORTAL_API_SECRET;
  return baseUrl && secret ? { baseUrl, secret } : undefined;
}

type Options = {
  body?: unknown;
  idempotencyKey?: string;
  next?: { tags?: string[]; revalidate?: number | false };
};

export type PortalReply<T> = { data: T; meta?: Record<string, unknown> };

export async function portalRequest<T>(config: PortalConfig, method: "GET" | "POST", path: string, options: Options = {}): Promise<PortalReply<T>> {
  const url = new URL(config.baseUrl + path);
  const pathWithQuery = url.pathname + url.search;
  const body = options.body === undefined ? "" : JSON.stringify(options.body);
  const timestamp = String((config.now ?? Date.now)());
  const requestId = randomUUID();

  const headers: Record<string, string> = {
    Accept: "application/json",
    "x-manna-timestamp": timestamp,
    "x-manna-request-id": requestId,
    "x-manna-signature": signPortalRequest(config.secret, timestamp, requestId, method, pathWithQuery, body),
  };
  if (body) headers["Content-Type"] = "application/json";
  if (options.idempotencyKey) headers["Idempotency-Key"] = options.idempotencyKey;

  const init: RequestInit & { next?: Options["next"] } = {
    method,
    headers,
    body: body || undefined,
    signal: AbortSignal.timeout(config.timeoutMs ?? 5000),
  };
  if (options.next) init.next = options.next;
  else init.cache = "no-store";

  let response: Response;
  try {
    response = await (config.fetchImpl ?? fetch)(url.toString(), init);
  } catch {
    throw new PortalError(0, "network");
  }

  let payload: { data?: T; meta?: Record<string, unknown>; error?: { code?: string; fields?: Record<string, string> } };
  try {
    payload = await response.json();
  } catch {
    throw new PortalError(response.status, "bad_response");
  }
  if (!response.ok || payload.data === undefined) {
    throw new PortalError(response.status, payload.error?.code ?? "bad_response", payload.error?.fields);
  }
  return { data: payload.data, meta: payload.meta };
}
