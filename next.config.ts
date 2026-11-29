// Next.js config: long browser cache for the heavy videos, textures and images in /public
import type { NextConfig } from "next";

const week = "public, max-age=604800, stale-while-revalidate=2592000";

const nextConfig: NextConfig = {
  images: { minimumCacheTTL: 2678400 },
  async headers() {
    const cached = ["video", "art", "earth", "ecosystem", "homepage"].map((folder) => ({
      source: `/${folder}/:path*`,
      headers: [{ key: "Cache-Control", value: week }],
    }));
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      { source: "/guessthisismyadmin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/guessthisismyadmin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      ...cached,
    ];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
