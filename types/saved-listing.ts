import { z } from "zod";
import {
  MARKETPLACES,
  TONES,
  listingRequestSchema,
  listingResponseSchema,
} from "@/types/listing";

/**
 * Save-listing contract. The client sends the product inputs plus the generated
 * result; the server attaches user_id from the session and persists to Supabase.
 */
export const saveListingRequestSchema = z.object({
  product: listingRequestSchema,
  generated: listingResponseSchema,
});
export type SaveListingRequest = z.infer<typeof saveListingRequestSchema>;

/**
 * Editable fields for an existing listing (snake_case to match DB columns).
 * Used by the Edit modal and PATCH /api/listings/[id].
 */
export const updateListingRequestSchema = z.object({
  product_name: z.string().trim().min(1, "Product name is required"),
  product_description: z.string().trim().default(""),
  condition: z.string().trim().min(1, "Condition is required"),
  price: z.number().nonnegative("Price must be zero or greater"),
  marketplace: z.enum(MARKETPLACES),
  tone: z.enum(TONES),
  generated_title: z.string().trim().min(1, "Title is required"),
  generated_description: z.string().trim().min(1, "Description is required"),
  selling_points: z.array(z.string().trim().min(1)).min(1, "Add at least one selling point"),
});
export type UpdateListingRequest = z.infer<typeof updateListingRequestSchema>;

/** A row from the `listings` table (snake_case to match the DB columns). */
export interface SavedListing {
  id: string;
  user_id: string;
  product_name: string;
  product_description: string;
  condition: string;
  price: number;
  marketplace: string;
  tone: string;
  generated_title: string;
  generated_description: string;
  selling_points: string[];
  created_at: string;
  updated_at: string;
}
