import { describe, expect, it } from "vitest";
import { buildImproveDescriptionPrompt, buildUserPrompt } from "@/lib/prompts";
import type { ListingRequest } from "@/types/listing";

/** Prompt-building tests (AC-9, AC-22). Pure string logic, no I/O. */

const base: ListingRequest = {
  name: "Oak Table",
  description: "",
  condition: "Used - Good",
  price: 120,
  marketplace: "eBay",
  tone: "Urgent Sale",
};

describe("buildUserPrompt", () => {
  it("weaves in the selected tone and marketplace (AC-9)", () => {
    const prompt = buildUserPrompt(base);
    expect(prompt).toContain("eBay");
    expect(prompt).toContain("Urgent Sale");
    // tone guidance string is included
    expect(prompt).toMatch(/time-sensitive/i);
  });

  it("uses the invent-prose branch when there is no description", () => {
    const prompt = buildUserPrompt(base);
    expect(prompt).toContain("Seller notes: (none)");
    expect(prompt).toMatch(/2-4 short paragraphs/);
  });

  it("uses the stay-faithful branch when a description is provided", () => {
    const prompt = buildUserPrompt({ ...base, description: "• solid oak\n• seats 6" });
    expect(prompt).toMatch(/Base this DIRECTLY on the seller notes/);
    expect(prompt).toContain("solid oak");
  });
});

describe("buildImproveDescriptionPrompt", () => {
  it("includes product context lines when provided", () => {
    const prompt = buildImproveDescriptionPrompt({
      description: "old chair",
      marketplace: "Carousell",
      tone: "Friendly",
      name: "Recliner",
      condition: "Used - Fair",
      price: 40,
    });
    expect(prompt).toContain("- Name: Recliner");
    expect(prompt).toContain("- Condition: Used - Fair");
    expect(prompt).toContain("- Price: 40");
    expect(prompt).toContain("Carousell");
  });

  it("omits context lines when no name/condition/price given", () => {
    const prompt = buildImproveDescriptionPrompt({
      description: "old chair",
      marketplace: "eBay",
      tone: "Professional",
    });
    expect(prompt).not.toContain("- Name:");
    expect(prompt).not.toContain("Product context");
  });
});
