import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { prepareImage } from "./prepare-image";

const imageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "Image");
const documentDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  "document",
);
let width = 3200;
let height = 1600;
let broken = false;
let canvasCreated = false;

beforeEach(() => {
  width = 3200;
  height = 1600;
  broken = false;
  canvasCreated = false;
  class TestImage {
    naturalWidth = width;
    naturalHeight = height;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_url: string) {
      queueMicrotask(() => (broken ? this.onerror?.() : this.onload?.()));
    }
  }
  Object.defineProperty(globalThis, "Image", {
    configurable: true,
    value: TestImage,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      createElement: () => {
        canvasCreated = true;
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: () => {} }),
          toBlob: (callback: (blob: Blob) => void) =>
            callback(
              new Blob([new Uint8Array(200_000)], { type: "image/webp" }),
            ),
        };
      },
    },
  });
});

afterEach(() => {
  if (imageDescriptor)
    Object.defineProperty(globalThis, "Image", imageDescriptor);
  else Reflect.deleteProperty(globalThis, "Image");
  if (documentDescriptor)
    Object.defineProperty(globalThis, "document", documentDescriptor);
  else Reflect.deleteProperty(globalThis, "document");
});

describe("image upload preparation", () => {
  it("keeps aspect ratio and returns the encoded type and bytes for signing", async () => {
    const source = new File([new Uint8Array(900_000)], "pack.png", {
      type: "image/png",
    });
    const result = await prepareImage(source);
    expect([result.width, result.height]).toEqual([1920, 960]);
    expect(result.file.type).toBe("image/webp");
    expect(result.file.name).toBe("pack.webp");
    expect(result.file.size).toBe(200_000);
    expect(source.type).toBe("image/png");
  });

  it("avoids re-encoding or upscaling a small delivery-ready original", async () => {
    width = 400;
    height = 300;
    const source = new File(["small"], "pack.webp", { type: "image/webp" });
    const result = await prepareImage(source);
    expect(result.file).toBe(source);
    expect([result.width, result.height]).toEqual([400, 300]);
    expect(canvasCreated).toBe(false);
  });

  it("rejects undecodable files before requesting an upload URL", async () => {
    broken = true;
    await expect(
      prepareImage(new File(["invalid"], "bad.png")),
    ).rejects.toThrow("Unable to decode");
    expect(canvasCreated).toBe(false);
  });
});
