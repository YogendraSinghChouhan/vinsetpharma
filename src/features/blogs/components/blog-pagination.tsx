import { PublicPagination } from "@/components/layout/public-pagination";
import { ROUTES } from "@/config/site";
export function BlogPagination(props: {
  currentPage: number;
  totalPages: number;
}) {
  return <PublicPagination basePath={ROUTES.blog} {...props} />;
}
