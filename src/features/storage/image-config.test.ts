import { describe, expect, it } from "bun:test";
import { hasLocalMatch } from "next/dist/shared/lib/match-local-pattern";
import { hasRemoteMatch } from "next/dist/shared/lib/match-remote-pattern";
import { getImageRemotePatterns, IMAGE_LOCAL_PATTERNS } from "./image-config";

describe("image optimizer source restrictions", () => {
  const patterns = getImageRemotePatterns([
    "https://assets.example.test/bucket/",
    "https://assets.example.test/bucket",
    undefined,
  ]);
  const allowed = (url: string) => hasRemoteMatch([], patterns, new URL(url));

  it("accepts configured objects and deduplicates identical prefixes", () => {
    expect(patterns).toHaveLength(1);
    expect(
      allowed("https://assets.example.test/bucket/products/pack.webp"),
    ).toBe(true);
  });

  it("rejects other accounts, prefixes, ports, protocols and cache-busting queries", () => {
    for (const url of [
      "https://other.neon.tech/bucket/products/pack.webp",
      "https://assets.example.test/other/products/pack.webp",
      "https://assets.example.test/bucket-else/products/pack.webp",
      "https://assets.example.test:444/bucket/products/pack.webp",
      "http://assets.example.test/bucket/products/pack.webp",
      "https://assets.example.test/bucket/products/pack.webp?v=1",
    ])
      expect(allowed(url)).toBe(false);
  });
});

describe("local image sources", () => {
  it("allows shipped images and hashed imports but rejects arbitrary paths and queries", () => {
    expect(hasLocalMatch(IMAGE_LOCAL_PATTERNS, "/images/home/hero.jpg")).toBe(
      true,
    );
    expect(
      hasLocalMatch(IMAGE_LOCAL_PATTERNS, "/_next/static/media/logo.123.png"),
    ).toBe(true);
    expect(
      hasLocalMatch(IMAGE_LOCAL_PATTERNS, "/images/home/hero.jpg?nonce=1"),
    ).toBe(false);
    expect(hasLocalMatch(IMAGE_LOCAL_PATTERNS, "/api/search?q=image")).toBe(
      false,
    );
  });
});
