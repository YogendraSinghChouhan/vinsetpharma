import { cn } from "@/lib/utils";
import type { PublicPostSummary } from "../public-data";
import { BlogCard } from "./blog-card";

type BlogGridProps = {
  posts: PublicPostSummary[];
  className?: string;
};

export function BlogGrid({ posts, className }: BlogGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}
