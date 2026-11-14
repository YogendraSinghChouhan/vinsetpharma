import { ALLOWED_CONTENT_TYPES, type AllowedContentType } from "./constants";

const MAX_DIMENSION = 1920;
const TARGET_BYTES = 500 * 1024;

/** Normalize new uploads before requesting a URL signed for their final bytes. */
export async function prepareImage(file: File): Promise<{
  file: File;
  width: number;
  height: number;
}> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Unable to decode this image."));
      image.src = url;
    });
    const ratio = Math.min(
      1,
      MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const width = Math.max(1, Math.round(image.naturalWidth * ratio));
    const height = Math.max(1, Math.round(image.naturalHeight * ratio));
    if (ratio === 1 && file.size <= TARGET_BYTES)
      return { file, width, height };

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to prepare this image for upload.");
    context.drawImage(image, 0, 0, width, height);
    let best: Blob | null = null;
    for (const quality of [0.85, 0.75, 0.65]) {
      const encoded = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (!encoded) throw new Error("Unable to encode this image.");
      if (!ALLOWED_CONTENT_TYPES.includes(encoded.type as AllowedContentType)) {
        throw new Error(
          "Your browser cannot prepare this image. Please upload a smaller JPEG, PNG or WebP.",
        );
      }
      if (!best || encoded.size < best.size) best = encoded;
      if (encoded.size <= TARGET_BYTES) break;
    }
    if (!best) throw new Error("Unable to prepare this image.");
    // Never replace an already smaller original unless resizing was necessary.
    if (ratio === 1 && best.size >= file.size) return { file, width, height };
    const extension =
      best.type === "image/webp"
        ? "webp"
        : best.type === "image/jpeg"
          ? "jpg"
          : "png";
    return {
      file: new File(
        [best],
        `${file.name.replace(/\.[^.]+$/, "")}.${extension}`,
        { type: best.type },
      ),
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
