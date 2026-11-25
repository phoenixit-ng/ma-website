import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/seo/security-headers";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A stray package-lock.json in the user profile would otherwise be taken as the workspace root.
  turbopack: { root: process.cwd() },
  // Photos are pre-sized by the brand kit; see src/components/ui/photo.tsx.
  images: { unoptimized: true },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(process.env.NODE_ENV !== "production") }];
  },
};

export default nextConfig;
