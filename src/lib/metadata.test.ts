import { describe, expect, it } from "bun:test";
import { createPageMetadata } from "./metadata";

const page = {
  title: "Products",
  description: "Browse products marketed by Vinset Pharmaceuticals.",
  path: "/products?page=2",
};

describe("createPageMetadata", () => {
  it("preserves page-specific canonical and sharing URLs", () => {
    const metadata = createPageMetadata(page);
    expect(metadata.alternates?.canonical).toBe(page.path);
    expect(metadata.openGraph?.url).toBe(page.path);
  });

  it("includes publication and modification dates for articles", () => {
    const metadata = createPageMetadata({
      ...page,
      type: "article",
      publishedTime: "2026-10-01T00:00:00.000Z",
      modifiedTime: "2026-11-01T00:00:00.000Z",
    });
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      publishedTime: "2026-10-01T00:00:00.000Z",
      modifiedTime: "2026-11-01T00:00:00.000Z",
    });
  });

  it("omits article dates on website pages", () => {
    const metadata = createPageMetadata({
      ...page,
      publishedTime: "2026-10-01T00:00:00.000Z",
      modifiedTime: "2026-11-01T00:00:00.000Z",
    });
    expect(metadata.openGraph).not.toHaveProperty("publishedTime");
    expect(metadata.openGraph).not.toHaveProperty("modifiedTime");
  });
});
