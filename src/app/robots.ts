import type { MetadataRoute } from "next";
import { getPages } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  const hidden = getPages()
    .filter((page) => !page.index)
    .map((page) => page.path);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", ...hidden] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl(""),
  };
}
