import { createHmac, timingSafeEqual } from "node:crypto";

// The portal tells the website when published content changes by calling POST /api/revalidate.
// Headers: x-manna-signature (hex), x-manna-timestamp (milliseconds), x-manna-event-id.
// Signature: HMAC-SHA256 over `${timestamp}.${eventId}.${rawBody}` with REVALIDATION_SECRET.

export const WEBHOOK_WINDOW_MS = 5 * 60 * 1000;

export function signWebhook(secret: string, timestamp: string, eventId: string, rawBody: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${eventId}.${rawBody}`).digest("hex");
}

export type WebhookVerdict = "ok" | "unauthorised" | "replay" | "unconfigured";

type Input = { signature: string; timestamp: string; eventId: string; rawBody: string };

/** Checks the signature, the timestamp window and that the event has not been seen before. */
export function createWebhookVerifier({ secret, now = Date.now }: { secret: string | undefined; now?: () => number }) {
  const seen = new Map<string, number>();

  return function verify({ signature, timestamp, eventId, rawBody }: Input): WebhookVerdict {
    if (!secret) return "unconfigured";
    if (!signature || !eventId || !/^\d{10,16}$/.test(timestamp)) return "unauthorised";
    if (Math.abs(now() - Number(timestamp)) > WEBHOOK_WINDOW_MS) return "unauthorised";

    const expected = Buffer.from(signWebhook(secret, timestamp, eventId, rawBody), "hex");
    const given = /^[0-9a-f]+$/i.test(signature) ? Buffer.from(signature, "hex") : Buffer.alloc(0);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return "unauthorised";

    for (const [id, time] of seen) if (now() - time > WEBHOOK_WINDOW_MS * 2) seen.delete(id);
    if (seen.has(eventId)) return "replay";
    seen.set(eventId, now());
    return "ok";
  };
}

export const WEBHOOK_EVENTS = ["content.published", "content.updated", "content.unpublished"];

/** Which pages show each kind of content. A tag the site does not know refreshes nothing. */
export const TAG_PATHS: Record<string, string[]> = {
  news: ["/", "/news", "/news/category/news", "/news/category/blog", "/parents"],
  announcements: ["/news", "/news/category/announcement", "/parents"],
  events: ["/", "/events"],
  pages: ["/about", "/academics", "/school-life", "/facilities", "/admissions", "/parents", "/contact"],
  settings: ["/"],
};

/** Single pages for a tag, when the event names the item that changed. */
const ITEM_PREFIX: Record<string, string> = { news: "/news/", announcements: "/news/", events: "/events/" };

/** Every page to refresh for an event, each once. Unknown tags refresh nothing; an unsafe slug is ignored. */
export function pathsForEvent(tags: string[], slug?: string): string[] {
  const paths = new Set<string>();
  const safeSlug = slug && /^[a-z0-9-]+$/.test(slug) ? slug : undefined;
  for (const tag of tags) {
    for (const path of TAG_PATHS[tag] ?? []) paths.add(path);
    if (safeSlug && ITEM_PREFIX[tag]) paths.add(ITEM_PREFIX[tag] + safeSlug);
  }
  return [...paths];
}
