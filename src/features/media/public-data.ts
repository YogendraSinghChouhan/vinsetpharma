import "server-only";

import { asc, count } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db/client";
import { MEDIA_CACHE_TAG, MEDIA_CAROUSEL_LIMIT } from "./constants";
import { type MediaType, media } from "./schema";

export type PublicMediaItem = {
  id: string;
  type: MediaType;
  fileKey: string;
  posterKey: string | null;
  durationSeconds: number | null;
  caption: string | null;
};

/**
 * Public read query for showcase media items.
 * Ordered by sortOrder ASC, createdAt ASC, id ASC (matching admin curation order).
 * Uses 'use cache' with MEDIA_CACHE_TAG and 'days' cacheLife.
 */
export async function getTopMedia(
  limit: number = MEDIA_CAROUSEL_LIMIT,
): Promise<PublicMediaItem[]> {
  "use cache";
  cacheTag(MEDIA_CACHE_TAG);
  cacheLife("days");

  const rows = await db
    .select({
      id: media.id,
      type: media.type,
      fileKey: media.fileKey,
      posterKey: media.posterKey,
      durationSeconds: media.durationSeconds,
      caption: media.caption,
    })
    .from(media)
    .orderBy(asc(media.sortOrder), asc(media.createdAt), asc(media.id))
    .limit(limit);

  return rows;
}

export const MEDIA_PAGE_SIZE = 18;
export async function getMediaPageCount() {
  "use cache: remote";
  cacheTag(MEDIA_CACHE_TAG);
  cacheLife("days");
  const [{ total }] = await db.select({ total: count() }).from(media);
  return Math.max(1, Math.ceil(Number(total) / MEDIA_PAGE_SIZE));
}
export async function getMediaPage(page: number) {
  "use cache: remote";
  cacheTag(MEDIA_CACHE_TAG);
  cacheLife("days");
  return db
    .select({
      id: media.id,
      type: media.type,
      fileKey: media.fileKey,
      posterKey: media.posterKey,
      width: media.width,
      height: media.height,
      caption: media.caption,
    })
    .from(media)
    .orderBy(asc(media.sortOrder), asc(media.createdAt), asc(media.id))
    .limit(MEDIA_PAGE_SIZE)
    .offset((page - 1) * MEDIA_PAGE_SIZE);
}
