import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse"],
  outputFileTracingIncludes: {
    "/**": ["./prisma/dev.db"],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
