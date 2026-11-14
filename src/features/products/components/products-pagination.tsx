import { PublicPagination } from "@/components/layout/public-pagination";
import { ROUTES } from "@/config/site";
export function ProductsPagination(props: {
  currentPage: number;
  totalPages: number;
}) {
  return <PublicPagination basePath={ROUTES.products} {...props} />;
}
