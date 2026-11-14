import "server-only";

import { and, asc, count, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db/client";
import {
  BLOG_CACHE_TAGS,
  HOME_LATEST_POSTS_LIMIT,
  PUBLIC_POSTS_PAGE_SIZE,
} from "./constants";
import { suitablePost, summaryColumns } from "./public-query";
import { getPlainTextExcerpt } from "./sanitize";
import { posts } from "./schema";

export type PublicPost = {
  id: string;
  slug: string;
  title: string;
  content: string;
  coverImageKey: string;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
};

export type PublicPostSummary = Pick<
  PublicPost,
  "id" | "slug" | "title" | "coverImageKey" | "publishedAt"
> & { excerpt: string };

const publicPostColumns = {
  id: posts.id,
  slug: posts.slug,
  title: posts.title,
  content: posts.content,
  coverImageKey: posts.coverImageKey,
  seoTitle: posts.seoTitle,
  seoDescription: posts.seoDescription,
  publishedAt: posts.publishedAt,
  updatedAt: posts.updatedAt,
};

/**
 * Public paginated read query for published blog posts.
 * Ordered by publishedAt desc, then id asc.
 * Uses 'use cache' with list tag and 'days' cacheLife.
 */
export async function getPublishedPostsPage({
  page,
  pageSize = PUBLIC_POSTS_PAGE_SIZE,
}: {
  page: number;
  pageSize?: number;
}): Promise<{
  items: PublicPostSummary[];
  totalItems: number;
  totalPages: number;
}> {
  "use cache: remote";
  cacheTag(BLOG_CACHE_TAGS.list);
  cacheLife("days");

  const { totalItems, totalPages } = await getPublishedPostsPageCount(pageSize);

  const offset = Math.max(0, (page - 1) * pageSize);

  if (page > totalPages) return { items: [], totalItems, totalPages };

  const rows = await db
    .select(summaryColumns)
    .from(posts)
    .where(suitablePost)
    .orderBy(desc(posts.publishedAt), asc(posts.id))
    .limit(pageSize)
    .offset(offset);

  return {
    items: rows.map((row) => ({
      ...row,
      excerpt: getPlainTextExcerpt(row.excerpt, 160),
    })),
    totalItems,
    totalPages,
  };
}

/**
 * Public read query for a single blog post by slug.
 * Tagged with per-slug tag AND list tag.
 */
export async function getPublishedPostBySlug(
  slug: string,
): Promise<PublicPost | null> {
  "use cache";
  cacheTag(BLOG_CACHE_TAGS.bySlug(slug), BLOG_CACHE_TAGS.list);
  cacheLife("days");

  const [post] = await db
    .select(publicPostColumns)
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.published, true)))
    .limit(1);

  return post ?? null;
}

/**
 * Public read query for latest published posts (e.g. for homepage).
 */
export async function getLatestPosts(
  limit: number = HOME_LATEST_POSTS_LIMIT,
): Promise<PublicPostSummary[]> {
  "use cache";
  cacheTag(BLOG_CACHE_TAGS.list);
  cacheLife("days");

  const rows = await db
    .select(summaryColumns)
    .from(posts)
    .where(suitablePost)
    .orderBy(desc(posts.publishedAt), asc(posts.id))
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    excerpt: getPlainTextExcerpt(row.excerpt, 160),
  }));
}

/**
 * Public read query returning published post slugs for static generation.
 */
export async function getPublishedPostSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(BLOG_CACHE_TAGS.list);
  cacheLife("days");

  const rows = await db
    .select({ slug: posts.slug })
    .from(posts)
    .where(suitablePost)
    .orderBy(desc(posts.publishedAt), asc(posts.id));

  return rows.map((r) => r.slug);
}

export type PostSitemapItem = {
  slug: string;
  updatedAt: Date;
};

/**
 * Public query returning slug and updatedAt for sitemap generation.
 */
export async function getPublishedPostsForSitemap(): Promise<
  PostSitemapItem[]
> {
  "use cache";
  cacheTag(BLOG_CACHE_TAGS.list);
  cacheLife("days");

  return db
    .select({
      slug: posts.slug,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .where(suitablePost)
    .orderBy(desc(posts.publishedAt), asc(posts.id));
}

export async function getPublishedPostsPageCount(
  pageSize = PUBLIC_POSTS_PAGE_SIZE,
) {
  "use cache: remote";
  cacheTag(BLOG_CACHE_TAGS.list);
  cacheLife("days");
  const [{ total }] = await db
    .select({ total: count() })
    .from(posts)
    .where(suitablePost);
  const totalItems = Number(total);
  return {
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}
