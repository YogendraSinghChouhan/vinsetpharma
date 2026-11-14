"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { IMAGE_SIZES } from "@/features/storage/image-config";

export type MediaGalleryItem = {
  id: string;
  type: "image" | "video";
  fileUrl: string;
  posterUrl?: string;
  width: number;
  height: number;
  caption: string | null;
};

type MediaGalleryProps = {
  items: MediaGalleryItem[];
};

function GalleryVideo({ item }: { item: MediaGalleryItem }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return (
      // Playback is explicitly requested by the visitor's play button.
      <video
        className="aspect-4/3 w-full bg-muted object-cover"
        controls
        autoPlay
        preload="none"
      >
        <source src={item.fileUrl} />
        <track kind="captions" />
        Your browser does not support video playback.
      </video>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play ${item.caption || "video"}`}
      className="relative block aspect-4/3 w-full overflow-hidden bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {item.posterUrl ? (
        <Image
          src={item.posterUrl}
          alt=""
          fill
          sizes={IMAGE_SIZES.gallery}
          className="object-cover"
        />
      ) : null}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="rounded-full bg-black/75 px-5 py-3 text-sm font-medium text-white">
          Play video
        </span>
      </span>
    </button>
  );
}

export function MediaGallery({ items }: MediaGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<MediaGalleryItem | null>(
    null,
  );

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <figure
            key={item.id}
            className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs"
          >
            {item.type === "video" ? (
              <GalleryVideo item={item} />
            ) : (
              <button
                type="button"
                onClick={() => setSelectedImage(item)}
                className="group block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                aria-label={`Open ${item.caption || "image"} in full size`}
              >
                <Image
                  src={item.fileUrl}
                  alt={item.caption || "Vinset pharmaceuticals media"}
                  width={item.width}
                  height={item.height}
                  sizes={IMAGE_SIZES.gallery}
                  className="aspect-4/3 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            )}
            {item.caption ? (
              <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      <Dialog
        open={selectedImage !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedImage(null);
          }
        }}
      >
        <DialogContent className="max-w-7xl border-0 bg-black/95 p-2 sm:p-4">
          {selectedImage ? (
            <>
              <DialogTitle className="sr-only">
                {selectedImage.caption || "Full-size media image"}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Full-size view of the selected media image.
              </DialogDescription>
              <Image
                src={selectedImage.fileUrl}
                alt={selectedImage.caption || "Vinset pharmaceuticals media"}
                width={selectedImage.width}
                height={selectedImage.height}
                sizes={IMAGE_SIZES.lightbox}
                loading="eager"
                className="max-h-[88vh] w-full object-contain"
              />
              {selectedImage.caption ? (
                <p className="px-2 pb-1 text-center text-sm text-white/85">
                  {selectedImage.caption}
                </p>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
