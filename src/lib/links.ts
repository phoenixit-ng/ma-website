import { site } from "@/content/site";

/** "0802 271 4004" becomes "tel:+2348022714004" (Nigerian numbers drop the leading 0). */
export function telHref(local: string) {
  const digits = local.replace(/\D/g, "");
  return `tel:+234${digits.replace(/^0/, "")}`;
}

const { lat, lng } = site.geo;

/** Static map links built from the school's coordinates. No API key and no embedded map script. */
export const mapLinks = {
  google: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
};

export const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);
