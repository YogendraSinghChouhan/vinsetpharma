import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PublicPagination } from "@/components/layout/public-pagination";
import { ROUTES } from "@/config/site";
import { PageHeader } from "@/features/marketing/components/page-header";
import { PAGE_META } from "@/features/marketing/content";
import {
  MediaGallery,
  type MediaGalleryItem,
} from "@/features/media/components/media-gallery";
import { getMediaPage, getMediaPageCount } from "@/features/media/public-data";
import { getImageUrl } from "@/features/storage/image-url";
import { createPageMetadata } from "@/lib/metadata";
import { parsePageParam } from "@/lib/pagination";

type MediaPageProps = { searchParams: Promise<{ page?: string | string[] }> };
export const instant = false;

export async function generateMetadata({
  searchParams,
}: MediaPageProps): Promise<Metadata> {
  const page = parsePageParam((await searchParams).page);
  if (page > 1 && page > (await getMediaPageCount())) notFound();
  return createPageMetadata({
    title: "Media Gallery",
    description: PAGE_META.media.description,
    path: ROUTES.media + (page > 1 ? `?page=${page}` : ""),
  });
}

export default async function MediaPage({ searchParams }: MediaPageProps) {
  const page = parsePageParam((await searchParams).page);
  const totalPages = await getMediaPageCount();
  if (page > totalPages) notFound();
  const items = await getMediaPage(page);
  const galleryItems: MediaGalleryItem[] = items.map((item) => ({
    id: item.id,
    type: item.type,
    fileUrl: getImageUrl(item.fileKey),
    posterUrl: item.posterKey ? getImageUrl(item.posterKey) : undefined,
    width: item.width,
    height: item.height,
    caption: item.caption,
  }));

  return (
    <>
      <PageHeader
        title="Media Gallery"
        description={PAGE_META.media.description}
        crumbs={[{ label: "Home", href: ROUTES.home }, { label: "Media" }]}
      />
      <Container className="py-12 sm:py-16 lg:py-20">
        {galleryItems.length > 0 ? (
          <>
            <MediaGallery items={galleryItems} />
            <PublicPagination
              basePath={ROUTES.media}
              currentPage={page}
              totalPages={totalPages}
            />
          </>
        ) : (
          <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
            <p className="text-lg font-medium">Media will be published soon.</p>
            <p className="mt-2 text-sm">
              Please check back later for product and packaging media.
            </p>
          </div>
        )}
      </Container>
    </>
  );
}
