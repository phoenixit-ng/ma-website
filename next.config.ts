import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/seo/security-headers";

// News and event photos are served by the portal when it is connected.
const portalOrigin = process.env.PORTAL_API_URL ? new URL(process.env.PORTAL_API_URL).origin : undefined;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A stray package-lock.json in the user profile would otherwise be taken as the workspace root.
  turbopack: { root: process.cwd() },
  // Photos are pre-sized by the brand kit; see src/components/ui/photo.tsx.
  images: { unoptimized: true },
  // The proxy drops trailing slashes itself, so an old WordPress address moves in one hop.
  skipTrailingSlashRedirect: true,
  // News and events are read from these folders when a page is refreshed on the server.
  outputFileTracingIncludes: { "/**": ["./src/content/news/**", "./src/content/events/**"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(process.env.NODE_ENV !== "production", portalOrigin ? [portalOrigin] : []) }];
  },
};

export default nextConfig;
