import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicPagination } from "@/components/layout/public-pagination";
import { ROUTES } from "@/config/site";
import { CATEGORY_ROUTES } from "@/features/categories/constants";
import {
  getPublicCategoryBySlug,
  getPublishedCategorySlugs,
  getPublishedProductsForCategory,
  getPublishedProductsForCategoryCount,
} from "@/features/categories/public-data";
import { PageHeader } from "@/features/marketing/components/page-header";
import { ProductGrid } from "@/features/products/components/product-grid";
import { createPageMetadata } from "@/lib/metadata";
import { parsePageParam } from "@/lib/pagination";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export const instant = false;

export async function generateStaticParams() {
  const slugs = await getPublishedCategorySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPublicCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const page = parsePageParam((await searchParams).page);
  if (
    page > 1 &&
    page > (await getPublishedProductsForCategoryCount(category.id))
  )
    notFound();
  return createPageMetadata({
    title: `${category.name} | Products`,
    description: `Browse ${category.name} products marketed under the Vinset name.`,
    path:
      CATEGORY_ROUTES.categoryDetail(slug) + (page > 1 ? `?page=${page}` : ""),
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = await getPublicCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const page = parsePageParam((await searchParams).page);
  const totalPages = await getPublishedProductsForCategoryCount(category.id);
  if (page > totalPages) notFound();
  const products = await getPublishedProductsForCategory(category.id, page);

  return (
    <>
      <PageHeader
        title={category.name}
        description={`Browse ${category.name.toLowerCase()} products marketed under the Vinset name.`}
        crumbs={[
          { label: "Home", href: ROUTES.home },
          { label: "Our Products", href: ROUTES.products },
          { label: category.name },
        ]}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
            <p className="text-lg font-medium">
              No products are currently listed in this category.
            </p>
            <p className="mt-2 text-sm">
              Browse all products or contact us for product information.
            </p>
          </div>
        ) : (
          <>
            <h2 className="sr-only">Products in {category.name}</h2>
            <ProductGrid products={products} />
            <PublicPagination
              basePath={CATEGORY_ROUTES.categoryDetail(slug)}
              currentPage={page}
              totalPages={totalPages}
            />
          </>
        )}
      </div>
    </>
  );
}
