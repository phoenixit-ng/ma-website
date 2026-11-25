export type ServerReply = { ok: boolean; reference?: string; message?: string; errors?: Record<string, string> };

export const FALLBACK = "We could not send this just now. Please try again, or call the school office on 0802 271 4004.";

/** What to tell the visitor when a submission fails. Fields are blamed only when the server named some. */
export function failureMessage(status: number, reply: ServerReply): string {
  if (status === 429) return "You have sent several requests in a short time. Please wait a few minutes and try again.";
  if (status === 400 && reply.errors && Object.keys(reply.errors).length > 0) return "Please check the highlighted fields.";
  return reply.message ?? FALLBACK;
}
