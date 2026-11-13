import { describe, expect, it } from "bun:test";
import { FEATURED_PRODUCTS_LIMIT } from "./constants";
import {
  createProductSchema,
  productCategoryIdsSchema,
  publishToggleSchema,
  reorderProductsSchema,
  setProductFeaturedSchema,
  updateProductSchema,
} from "./validation";

describe("Product Validation Schemas", () => {
  const validUuid = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";
  const secondValidUuid = "8a2ceb3c-2a6c-4a9c-8acc-1a0c6a2cba5c";

  describe("FEATURED_PRODUCTS_LIMIT", () => {
    it("is configured to 8 as single source of truth", () => {
      expect(FEATURED_PRODUCTS_LIMIT).toBe(8);
    });
  });

  describe("setProductFeaturedSchema", () => {
    it("accepts valid input with featured = true", () => {
      const result = setProductFeaturedSchema.safeParse({
        id: validUuid,
        featured: true,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe(validUuid);
        expect(result.data.featured).toBe(true);
      }
    });

    it("accepts valid input with featured = false", () => {
      const result = setProductFeaturedSchema.safeParse({
        id: validUuid,
        featured: false,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe(validUuid);
        expect(result.data.featured).toBe(false);
      }
    });

    it("rejects invalid UUID format", () => {
      const result = setProductFeaturedSchema.safeParse({
        id: "invalid-uuid",
        featured: true,
      });
      expect(result.success).toBe(false);
    });

    it("rejects non-boolean featured value", () => {
      const result = setProductFeaturedSchema.safeParse({
        id: validUuid,
        featured: "yes",
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing featured property", () => {
      const result = setProductFeaturedSchema.safeParse({
        id: validUuid,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("publishToggleSchema", () => {
    it("accepts valid input with published = true and false", () => {
      expect(
        publishToggleSchema.safeParse({ id: validUuid, published: true })
          .success,
      ).toBe(true);
      expect(
        publishToggleSchema.safeParse({ id: validUuid, published: false })
          .success,
      ).toBe(true);
    });

    it("rejects invalid UUID", () => {
      expect(
        publishToggleSchema.safeParse({ id: "not-a-uuid", published: true })
          .success,
      ).toBe(false);
    });
  });

  describe("reorderProductsSchema", () => {
    it("accepts non-empty array of unique UUIDs", () => {
      const result = reorderProductsSchema.safeParse({
        ids: [validUuid, secondValidUuid],
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty ids array", () => {
      const result = reorderProductsSchema.safeParse({
        ids: [],
      });
      expect(result.success).toBe(false);
    });

    it("rejects ids array with fewer than 2 items", () => {
      const result = reorderProductsSchema.safeParse({
        ids: [validUuid],
      });
      expect(result.success).toBe(false);
    });

    it("rejects duplicate ids in array", () => {
      const result = reorderProductsSchema.safeParse({
        ids: [validUuid, validUuid],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("productCategoryIdsSchema", () => {
    it("accepts a single valid category ID in an array", () => {
      const result = productCategoryIdsSchema.safeParse([validUuid]);
      expect(result.success).toBe(true);
    });

    it("accepts multiple valid unique category IDs", () => {
      const result = productCategoryIdsSchema.safeParse([
        validUuid,
        secondValidUuid,
      ]);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual([validUuid, secondValidUuid]);
      }
    });

    it("rejects empty category array", () => {
      const result = productCategoryIdsSchema.safeParse([]);
      expect(result.success).toBe(false);
    });

    it("rejects non-uuid strings in category array", () => {
      const result = productCategoryIdsSchema.safeParse(["invalid-uuid"]);
      expect(result.success).toBe(false);
    });

    it("rejects duplicate category IDs in array", () => {
      const result = productCategoryIdsSchema.safeParse([validUuid, validUuid]);
      expect(result.success).toBe(false);
    });
  });

  describe("createProductSchema with multiple categories", () => {
    const baseValidProduct = {
      title: "Paracetamol Extra 500mg",
      tagline: "Fast pain relief tablets",
      description: "For mild to moderate pain and fever reduction.",
      imageKey: "products/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d.jpg",
    };

    it("accepts multiple categories in categoryIds", () => {
      const result = createProductSchema.safeParse({
        ...baseValidProduct,
        categoryIds: [validUuid, secondValidUuid],
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.categoryIds).toEqual([validUuid, secondValidUuid]);
      }
    });

    it("accepts a single category in categoryIds", () => {
      const result = createProductSchema.safeParse({
        ...baseValidProduct,
        categoryIds: [validUuid],
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.categoryIds).toEqual([validUuid]);
      }
    });

    it("accepts backwards-compatible categoryId property", () => {
      const result = createProductSchema.safeParse({
        ...baseValidProduct,
        categoryId: validUuid,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.categoryIds).toEqual([validUuid]);
      }
    });

    it("rejects when no categories are provided", () => {
      const result = createProductSchema.safeParse({
        ...baseValidProduct,
        categoryIds: [],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateProductSchema with multiple categories", () => {
    const baseValidUpdate = {
      id: validUuid,
      title: "Paracetamol Extra 500mg",
      tagline: "Fast pain relief tablets",
      description: "For mild to moderate pain and fever reduction.",
      imageKey: "products/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d.jpg",
    };

    it("accepts multiple categories in categoryIds", () => {
      const result = updateProductSchema.safeParse({
        ...baseValidUpdate,
        categoryIds: [validUuid, secondValidUuid],
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.categoryIds).toEqual([validUuid, secondValidUuid]);
      }
    });

    it("accepts backwards-compatible categoryId property", () => {
      const result = updateProductSchema.safeParse({
        ...baseValidUpdate,
        categoryId: secondValidUuid,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.categoryIds).toEqual([secondValidUuid]);
      }
    });
  });
});
