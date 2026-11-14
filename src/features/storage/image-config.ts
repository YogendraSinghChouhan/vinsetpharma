import type { NextConfig } from "next";

// CSS slot widths, including the site's container caps. Pixel density is handled
// by the browser when it chooses a candidate from Next.js's srcset.
export const IMAGE_SIZES = {
  hero: "(min-width: 1280px) 470px, (min-width: 1024px) calc((100vw - 16px) * 5 / 12 - 48px), (min-width: 640px) 512px, calc(100vw - 32px)",
  card: "(min-width: 1152px) 320px, (min-width: 1024px) calc((100vw - 192px) / 3), (min-width: 640px) calc((100vw - 136px) / 2), calc(100vw - 64px)",
  carouselCard:
    "(min-width: 1280px) 358px, (min-width: 1024px) calc((100vw - 208px) / 3), (min-width: 640px) calc((100vw - 136px) / 2), calc(100vw - 64px)",
  featuredProduct:
    "(min-width: 1280px) 342px, (min-width: 1024px) calc((100vw - 256px) / 3), (min-width: 640px) calc((100vw - 168px) / 2), calc(100vw - 72px)",
  category:
    "(min-width: 1280px) 341px, (min-width: 1024px) calc(33.7vw - 92px), (min-width: 640px) calc((100vw - 128px) / 2), calc(88vw - 64px)",
  productDetail:
    "(min-width: 1152px) 528px, (min-width: 1024px) calc((100vw - 96px) / 2), (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)",
  gallery:
    "(min-width: 1280px) 389px, (min-width: 1024px) calc((100vw - 112px) / 3), (min-width: 640px) calc((100vw - 72px) / 2), calc(100vw - 32px)",
  lightbox: "(min-width: 1280px) 1248px, calc(100vw - 48px)",
  uploadPreview: "(min-width: 640px) 448px, calc(100vw - 64px)",
  adminMedia:
    "(min-width: 1024px) calc((100vw - 384px) / 5), (min-width: 768px) calc((100vw - 96px) / 4), (min-width: 640px) calc((100vw - 80px) / 3), calc((100vw - 44px) / 2)",
  adminHero:
    "(min-width: 1536px) 720px, (min-width: 1024px) calc((100vw - 352px) * 0.58), calc(100vw - 64px)",
} as const;

export const IMMUTABLE_ASSET_CACHE_CONTROL =
  "public, max-age=31536000, immutable";

/** Limit optimizer sources to the configured public object prefixes. */
export function getImageRemotePatterns(
  publicUrls: readonly (string | undefined)[],
): NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]> {
  const patterns: NonNullable<
    NonNullable<NextConfig["images"]>["remotePatterns"]
  > = [];
  const seen = new Set<string>();
  for (const value of publicUrls) {
    if (!value) continue;
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:")
      throw new Error("Public image storage must use HTTP or HTTPS.");
    const pathname = `${url.pathname.replace(/\/+$/, "")}/**`;
    const identity = url.origin + pathname;
    if (seen.has(identity)) continue;
    seen.add(identity);
    patterns.push({
      protocol: url.protocol === "https:" ? "https" : "http",
      hostname: url.hostname,
      port: url.port,
      pathname,
      search: "",
    });
  }
  return patterns;
}

export const IMAGE_LOCAL_PATTERNS = [
  { pathname: "/images/**", search: "" },
  { pathname: "/_next/static/media/**", search: "" },
  { pathname: "/logo.png", search: "" },
];
