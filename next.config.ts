import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
  async redirects() {
    return [
      { source: "/work/damir-project", destination: "/work/character-cleanup-rigging", permanent: true },
      { source: "/work/sergio-project", destination: "/work/prison-character-animation", permanent: true },
      { source: "/work/dorcas-med-animation", destination: "/work/medical-product-animation", permanent: true },
      { source: "/work/rita-ai-scenes", destination: "/work/ai-assisted-parasite-scenes", permanent: true },
      { source: "/work/zain-kourtnee-3d-animation", destination: "/work/zain-clothing-rig-animation", permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon" }];
  },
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
