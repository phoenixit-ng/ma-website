import gone from "../../gone.json";
import redirects from "../../redirects.json";

// Used by the proxy, so this file avoids the "@/" alias and anything that needs Node.

const GONE = new Set<string>(gone);
const MOVED = new Map<string, string>(redirects.map((entry) => [entry.from, entry.to]));

// WordPress listing addresses that never had a page of their own on the new site.
const LISTINGS = [/^\/category\//, /^\/tag\//, /^\/author\//, /^\/feed$/, /^\/comments\/feed$/, /^\/\d{4}\/\d{2}(\/|$)/];

export type LegacyAnswer = { kind: "gone" } | { kind: "redirect"; to: string } | null;

/**
 * Decides what to do with an address from the old WordPress site: spam posts are gone for good,
 * old pages move to their new home in a single hop, and a trailing slash is dropped.
 */
export function resolveLegacy(pathname: string): LegacyAnswer {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (GONE.has(path)) return { kind: "gone" };
  const moved = MOVED.get(path);
  if (moved) return { kind: "redirect", to: moved };
  if (LISTINGS.some((pattern) => pattern.test(path))) return { kind: "redirect", to: "/news" };
  if (path !== pathname) return { kind: "redirect", to: path };
  return null;
}
