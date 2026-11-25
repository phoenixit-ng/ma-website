import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A stray package-lock.json in the user profile would otherwise be taken as the workspace root.
  turbopack: { root: process.cwd() },
  // Photos are pre-sized by the brand kit; see src/components/ui/photo.tsx.
  images: { unoptimized: true },
};

export default nextConfig;
