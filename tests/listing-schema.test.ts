import { describe, expect, it } from "vitest";
import {
  describeImageRequestSchema,
  improveDescriptionRequestSchema,
  listingRequestSchema,
  NAME_MAX,
} from "@/types/listing";

/** Validation contract tests (AC-1, AC-4, AC-5, AC-7, AC-18, AC-19, AC-22). */

const validListing = {
  name: "Vintage Lamp",
  description: "A nice lamp",
  condition: "Used - Good",
  price: 25,
  marketplace: "eBay",
  tone: "Professional",
};

describe("listingRequestSchema", () => {
  it("accepts a full valid body and defaults description to ''", () => {
    const { name, ...noDesc } = { ...validListing, description: undefined };
    const parsed = listingRequestSchema.safeParse({ name, ...noDesc });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.description).toBe("");
  });

  it("rejects a missing name (AC-1/AC-4)", () => {
    const parsed = listingRequestSchema.safeParse({ ...validListing, name: "" });
    expect(parsed.success).toBe(false);
    if (!parsed.success)
      expect(parsed.error.issues[0].message).toMatch(/name is required/i);
  });

  it("rejects a missing condition", () => {
    const parsed = listingRequestSchema.safeParse({ ...validListing, condition: "" });
    expect(parsed.success).toBe(false);
  });

  it("rejects a non-numeric price (AC-5)", () => {
    const parsed = listingRequestSchema.safeParse({ ...validListing, price: "free" });
    expect(parsed.success).toBe(false);
  });

  it("rejects a negative price (AC-5)", () => {
    const parsed = listingRequestSchema.safeParse({ ...validListing, price: -1 });
    expect(parsed.success).toBe(false);
  });

  it("accepts price of exactly zero (boundary)", () => {
    const parsed = listingRequestSchema.safeParse({ ...validListing, price: 0 });
    expect(parsed.success).toBe(true);
  });

  it("rejects a name over NAME_MAX", () => {
    const parsed = listingRequestSchema.safeParse({
      ...validListing,
      name: "x".repeat(NAME_MAX + 1),
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects an unknown marketplace/tone enum", () => {
    expect(
      listingRequestSchema.safeParse({ ...validListing, marketplace: "Etsy" }).success
    ).toBe(false);
    expect(
      listingRequestSchema.safeParse({ ...validListing, tone: "Sarcastic" }).success
    ).toBe(false);
  });
});

describe("describeImageRequestSchema", () => {
  const img = "data:image/png;base64,iVBORw0KGgo=";

  it("accepts one valid image data URL", () => {
    expect(describeImageRequestSchema.safeParse({ images: [img] }).success).toBe(true);
  });

  it("rejects an empty image array", () => {
    const parsed = describeImageRequestSchema.safeParse({ images: [] });
    expect(parsed.success).toBe(false);
    if (!parsed.success)
      expect(parsed.error.issues[0].message).toMatch(/at least one image/i);
  });

  it("rejects more than MAX_IMAGES", () => {
    const parsed = describeImageRequestSchema.safeParse({ images: Array(6).fill(img) });
    expect(parsed.success).toBe(false);
    if (!parsed.success)
      expect(parsed.error.issues.some((i) => i.code === "too_big")).toBe(true);
  });

  it("rejects a non-image data URL", () => {
    const parsed = describeImageRequestSchema.safeParse({
      images: ["data:application/pdf;base64,AAAA"],
    });
    expect(parsed.success).toBe(false);
  });
});

describe("improveDescriptionRequestSchema", () => {
  const base = { marketplace: "Carousell", tone: "Casual" };

  it("accepts a description of at least 10 chars", () => {
    const parsed = improveDescriptionRequestSchema.safeParse({
      ...base,
      description: "Good sturdy oak table",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects a description shorter than the minimum", () => {
    const parsed = improveDescriptionRequestSchema.safeParse({
      ...base,
      description: "short",
    });
    expect(parsed.success).toBe(false);
  });
});
