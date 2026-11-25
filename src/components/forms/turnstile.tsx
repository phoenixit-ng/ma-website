"use client";

import { useEffect, useRef } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (node: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void }) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
};

let loading: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve((window as unknown as { turnstile: TurnstileApi }).turnstile);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return loading;
}

/**
 * Cloudflare's "are you human" check. It renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set;
 * the server enforces it only when TURNSTILE_SECRET is set, so the two are switched on together.
 */
export function Turnstile({ onToken, renew = 0 }: { onToken: (token: string) => void; renew?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const latest = useRef(onToken);
  latest.current = onToken;

  useEffect(() => {
    const node = ref.current;
    if (!SITE_KEY || !node) return;
    let widget: string | undefined;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled) return;
        widget = widgetId.current = api.render(node, {
          sitekey: SITE_KEY,
          callback: (token) => latest.current(token),
          "expired-callback": () => latest.current(""),
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (widget) (window as unknown as { turnstile?: TurnstileApi }).turnstile?.remove(widget);
    };
  }, []);

  // A token works once. After a failed attempt, ask for a fresh one.
  useEffect(() => {
    if (!renew || !widgetId.current) return;
    latest.current("");
    (window as unknown as { turnstile?: TurnstileApi }).turnstile?.reset(widgetId.current);
  }, [renew]);

  if (!SITE_KEY) return null;
  return <div ref={ref} className="sm:col-span-2" />;
}
