import { revalidatePath, revalidateTag } from "next/cache";
import { createWebhookVerifier, pathsForEvent, TAG_PATHS, WEBHOOK_EVENTS } from "@/lib/revalidate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const verify = createWebhookVerifier({ secret: process.env.REVALIDATION_SECRET || undefined });

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// Called by the portal after content is published, changed or withdrawn.
export async function POST(request: Request) {
  const rawBody = await request.text();
  const verdict = verify({
    signature: request.headers.get("x-manna-signature") ?? "",
    timestamp: request.headers.get("x-manna-timestamp") ?? "",
    eventId: request.headers.get("x-manna-event-id") ?? "",
    rawBody,
  });
  if (verdict === "unconfigured") return reply(503, { ok: false });
  if (verdict === "unauthorised") return reply(401, { ok: false });
  if (verdict === "replay") return reply(409, { ok: false });

  let payload: { type?: unknown; tags?: unknown; slug?: unknown };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return reply(400, { ok: false });
  }
  if (typeof payload.type !== "string" || !WEBHOOK_EVENTS.includes(payload.type) || !Array.isArray(payload.tags)) {
    return reply(400, { ok: false });
  }

  const tags = payload.tags.map(String).filter((tag) => tag in TAG_PATHS);
  // The portal reads are cached under the tag names, so expire those first, then the pages.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  const paths = pathsForEvent(tags, typeof payload.slug === "string" ? payload.slug : undefined);
  for (const path of paths) revalidatePath(path);
  return reply(200, { ok: true, refreshed: paths.length });
}
