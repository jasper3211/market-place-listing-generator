import { z } from "zod";

/**
 * Shared data contract for the listing generator.
 * The same zod schema validates the form (client) and the request body (server),
 * keeping AC-4/AC-5 (client) and AC-7 (server) in sync from one source of truth.
 */

// AC-2 — exactly these three marketplaces, Facebook Marketplace is the default.
export const MARKETPLACES = [
  "Facebook Marketplace",
  "Carousell",
  "eBay",
] as const;
export type Marketplace = (typeof MARKETPLACES)[number];
export const DEFAULT_MARKETPLACE: Marketplace = "Facebook Marketplace";

// AC-3 — exactly these four tones, Professional is the default.
export const TONES = ["Professional", "Casual", "Friendly", "Urgent Sale"] as const;
export type Tone = (typeof TONES)[number];
export const DEFAULT_TONE: Tone = "Professional";

// Condition options for the dropdown (AC-1 — condition is required).
export const CONDITIONS = [
  "New",
  "Used - Like New",
  "Used - Good",
  "Used - Fair",
  "For Parts / Not Working",
] as const;
export type Condition = (typeof CONDITIONS)[number];

// Char caps that drive the counters in the UI (match the reference design).
export const NAME_MAX = 120;
export const DESCRIPTION_MAX = 2000;

// AC-1 — name, condition, price required; description optional.
// AC-5 — price must be a non-negative number.
export const listingRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(NAME_MAX, `Keep it under ${NAME_MAX} characters`),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX, `Keep it under ${DESCRIPTION_MAX} characters`)
    .optional()
    .default(""),
  condition: z.string().trim().min(1, "Condition is required"),
  price: z
    .number({ invalid_type_error: "Price must be a number" })
    .nonnegative("Price must be zero or greater"),
  marketplace: z.enum(MARKETPLACES),
  tone: z.enum(TONES),
});

export type ListingRequest = z.infer<typeof listingRequestSchema>;

// AC-8 — response always carries title, description, and >= 3 selling points.
export const listingResponseSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  sellingPoints: z.array(z.string().min(1)).min(3),
});

export type ListingResponse = z.infer<typeof listingResponseSchema>;

export interface ApiError {
  error: string;
  // Specific server-side message, included only in development for debugging.
  detail?: string;
}

// --- Image upload + AI description features ---------------------------------

// AC-18 — accepted image formats and size cap (validated client + server).
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const MAX_IMAGE_MB = 4;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
// Up to this many images per listing (vision models cap multi-image requests).
export const MAX_IMAGES = 5;

// A single base64 image data URL — JPG/PNG/WEBP only.
export const imageDataUrlSchema = z
  .string()
  .regex(/^data:image\/(jpeg|png|webp);base64,/, "Unsupported image format");

// AC-19 — describe a product from one or more images. Body carries data URLs.
export const describeImageRequestSchema = z.object({
  images: z
    .array(imageDataUrlSchema)
    .min(1, "Add at least one image")
    .max(MAX_IMAGES, `Add up to ${MAX_IMAGES} images`),
});
export type DescribeImageRequest = z.infer<typeof describeImageRequestSchema>;

// AC-22 — improve an existing description for the chosen marketplace/tone.
// Require a meaningful description (>= 10 non-space chars) so the AI has
// something real to work with; this mirrors the client-side button guard.
// Name/condition/price are optional context that sharpen the rewrite when set.
export const IMPROVE_DESCRIPTION_MIN = 10;
export const improveDescriptionRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(
      IMPROVE_DESCRIPTION_MIN,
      `Enter at least ${IMPROVE_DESCRIPTION_MIN} characters to improve`
    ),
  name: z.string().trim().max(NAME_MAX).optional().default(""),
  condition: z.string().trim().optional().default(""),
  price: z
    .number()
    .nonnegative("Price must be zero or greater")
    .optional(),
  marketplace: z.enum(MARKETPLACES),
  tone: z.enum(TONES),
});
export type ImproveDescriptionRequest = z.infer<
  typeof improveDescriptionRequestSchema
>;

// Response for the describe-image endpoint (plain description text).
export const descriptionResponseSchema = z.object({
  description: z.string().min(1),
});
export type DescriptionResponse = z.infer<typeof descriptionResponseSchema>;

// Structured response for Improve Description: the rewritten text plus a
// human-readable summary of what changed, so users see the value added.
export const improveDescriptionResponseSchema = z.object({
  improvedDescription: z.string().min(1),
  improvements: z.array(z.string().min(1)).min(1),
});
export type ImproveDescriptionResponse = z.infer<
  typeof improveDescriptionResponseSchema
>;
