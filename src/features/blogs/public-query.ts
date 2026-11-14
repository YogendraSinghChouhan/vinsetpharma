import { and, eq, sql } from "drizzle-orm";
import { UNSUITABLE_PUBLIC_COPY } from "./public-copy";
import { posts } from "./schema";

// Keep the complete content policy in SQL so listing payloads need no article
// bodies. PostgreSQL uses \y for the word boundary represented by JS's \b.
const publicCopy = sql`concat_ws(' ', ${posts.title}, ${posts.content}, ${posts.seoTitle}, ${posts.seoDescription})`;
export const suitablePost = and(
  eq(posts.published, true),
  ...UNSUITABLE_PUBLIC_COPY.map((pattern) => {
    const source = pattern.source.replaceAll("\\b", "\\y");
    return pattern.ignoreCase
      ? sql`${publicCopy} !~* ${source}`
      : sql`${publicCopy} !~ ${source}`;
  }),
);
export const summaryColumns = {
  id: posts.id,
  slug: posts.slug,
  title: posts.title,
  coverImageKey: posts.coverImageKey,
  publishedAt: posts.publishedAt,
  // Bound transfer even for a long body; decode entities/word boundaries below.
  excerpt: sql<string>`left(regexp_replace(regexp_replace(${posts.content}, '<[^>]*>', ' ', 'g'), '[[:space:]]+', ' ', 'g'), 1024)`,
};
