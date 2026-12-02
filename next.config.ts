import type { NextConfig } from "next";
import { env } from "./src/config/env";
import {
  getImageRemotePatterns,
  IMAGE_LOCAL_PATTERNS,
} from "./src/features/storage/image-config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: false,
  reactCompiler: true,
  images: {
    loader: "custom",
    loaderFile: "./src/features/storage/image-loader.ts",
    remotePatterns: getImageRemotePatterns([
      env.S3_PUBLIC_URL,
      env.NEXT_PUBLIC_S3_PUBLIC_URL,
    ]),
    localPatterns: IMAGE_LOCAL_PATTERNS,
    minimumCacheTTL: 2_678_400,
    formats: ["image/webp"],
    qualities: [75],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
