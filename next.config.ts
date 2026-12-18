import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  images: {
    // Smaller files for browsers that support them; each format is cached separately.
    formats: ["image/avif", "image/webp"],
    // Every photo URL carries ?v=<modified-time> (lib/images.ts), so a replaced photo gets a new
    // URL and a long cache can never serve a stale version.
    minimumCacheTTL: 2678400, // 31 days
    localPatterns: [
      // Photos get a ?v=<modified-time> cache-buster (lib/images.ts), so allow a query here.
      { pathname: "/images/**" },
      // Everything else under /brand must be a plain URL.
      { pathname: "/brand/**", search: "" },
    ],
  },
  // Long browser/CDN caching for static media. Safe because every URL is versioned with ?v=.
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/videos/:path*", headers: longCache },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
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
