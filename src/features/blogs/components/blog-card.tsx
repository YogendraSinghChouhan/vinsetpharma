import { ROUTES } from "@/config/site";
import type { PublicPostSummary } from "../public-data";
import { BlogCardView, type BlogCardViewProps } from "./blog-card-view";

export { BlogCardView, type BlogCardViewProps };

export type BlogCardProps = {
  post: PublicPostSummary;
  priority?: boolean;
  sizes?: string;
};

export function BlogCard({ post, priority = false, sizes }: BlogCardProps) {
  return (
    <BlogCardView
      href={ROUTES.blogDetail(post.slug)}
      title={post.title}
      excerpt={post.excerpt}
      coverImageKey={post.coverImageKey}
      publishedAt={post.publishedAt}
      priority={priority}
      sizes={sizes}
    />
  );
}
