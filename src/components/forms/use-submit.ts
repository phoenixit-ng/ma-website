"use client";

import { useCallback, useState } from "react";

export type SubmitState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; reference?: string }
  | { status: "failed"; message: string };

type ServerReply = { ok: boolean; reference?: string; message?: string; errors?: Record<string, string> };

const FALLBACK = "We could not send this just now. Please try again, or call the school office on 0802 271 4004.";

/**
 * Posts a form to one of the site's route handlers and tracks the result. Field errors from the
 * server are handed back so the form can show them beside the fields; the visitor's input is kept.
 */
export function useSubmit<T>(endpoint: string, onFieldErrors?: (errors: Record<string, string>) => void) {
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  const submit = useCallback(
    async (data: T & { turnstileToken?: string }) => {
      setState({ status: "sending" });
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const reply = (await response.json().catch(() => ({ ok: false }))) as ServerReply;
        if (response.ok && reply.ok) {
          setState({ status: "sent", reference: reply.reference });
          return true;
        }
        if (response.status === 400 && reply.errors) onFieldErrors?.(reply.errors);
        const message =
          response.status === 429
            ? "You have sent several requests in a short time. Please wait a few minutes and try again."
            : response.status === 400
              ? "Please check the highlighted fields."
              : (reply.message ?? FALLBACK);
        setState({ status: "failed", message });
      } catch {
        setState({ status: "failed", message: FALLBACK });
      }
      return false;
    },
    [endpoint, onFieldErrors],
  );

  return { state, submit, reset: () => setState({ status: "idle" }) };
}
