import { NextResponse } from "next/server";
import { z } from "zod";
import { searchPublicContent } from "@/features/search/data";

import { checkSearchRateLimit } from "@/features/search/rate-limit";

const searchQuerySchema = z.object({
  q: z.string().trim().min(2).max(100),
});

export async function GET(request: Request) {
  const query = searchQuerySchema.safeParse({
    q: new URL(request.url).searchParams.get("q") ?? "",
  });

  if (!query.success) {
    return NextResponse.json(
      { error: "Search query must contain between 2 and 100 characters." },
      { status: 400 },
    );
  }

  // Vercel supplies x-real-ip; avoid trusting arbitrary forwarding headers elsewhere.
  const client = process.env.VERCEL
    ? (request.headers.get("x-real-ip") ?? "unknown")
    : "local";
  const retryAfter = checkSearchRateLimit(client);
  if (retryAfter)
    return NextResponse.json(
      { error: "Too many searches. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
          "Cache-Control": "no-store",
        },
      },
    );
  try {
    const results = await searchPublicContent(query.data.q);
    // Tagged server cache handles freshness; an untagged CDN cache could retain
    // results after the administrator unpublishes a product.
    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Search is temporarily unavailable." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
