"use client";

import type { ImageLoaderProps } from "next/image";

export default function imageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  // Local assets belong to this build and may not exist on the live website yet.
  if (src.startsWith("/")) return src;

  const params = new URLSearchParams({
    url: src,
    w: String(width),
    q: String(quality ?? 75),
    output: "webp",
    we: "",
  });

  return `https://wsrv.nl/?${params}`;
}
