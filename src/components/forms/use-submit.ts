"use client";

import { useCallback, useState } from "react";
import { FALLBACK, failureMessage, type ServerReply } from "./failure-message";

export type SubmitState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent"; reference?: string }
  | { status: "failed"; message: string };

/**
 * Posts a form to one of the site's route handlers and tracks the result. Field errors from the
 * server are handed back so the form can show them beside the fields; the visitor's input is kept.
 */
export function useSubmit<T>(endpoint: string, onFieldErrors?: (errors: Record<string, string>) => void) {
  const [state, setState] = useState<SubmitState>({ status: "idle" });
  // Counts failed attempts, so a one-use security token can be renewed before the retry.
  const [failures, setFailures] = useState(0);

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
        setFailures((count) => count + 1);
        setState({ status: "failed", message: failureMessage(response.status, reply) });
      } catch {
        setFailures((count) => count + 1);
        setState({ status: "failed", message: FALLBACK });
      }
      return false;
    },
    [endpoint, onFieldErrors],
  );

  return { state, submit, failures, reset: () => setState({ status: "idle" }) };
}
