import OpenAI from "openai";
import {
  improveDescriptionResponseSchema,
  listingResponseSchema,
  type ImproveDescriptionResponse,
  type ListingRequest,
  type ListingResponse,
} from "@/types/listing";
import {
  IMPROVE_SYSTEM_PROMPT,
  SYSTEM_PROMPT,
  VISION_SYSTEM_PROMPT,
  VISION_USER_PROMPT,
  buildImproveDescriptionPrompt,
  buildUserPrompt,
} from "@/lib/prompts";
import type {
  DescribeImageRequest,
  ImproveDescriptionRequest,
} from "@/types/listing";

/**
 * Server-only LLM integration (AC-15).
 * Uses the OpenAI SDK pointed at any OpenAI-compatible endpoint. Defaults to
 * Groq's free API (set GROQ_API_KEY or OPENAI_API_KEY); override OPENAI_BASE_URL
 * and OPENAI_MODEL to use OpenAI, OpenRouter, Gemini, or a local Ollama instead.
 * The key is read here and nowhere else; this module must never be imported by a
 * client component. The guard below fails loudly if it ever is.
 */
if (typeof window !== "undefined") {
  throw new Error("lib/openai.ts is server-only and must not run in the browser");
}

// Groq is OpenAI-compatible; these defaults make the app work with a free key.
const BASE_URL = process.env.OPENAI_BASE_URL ?? "https://api.groq.com/openai/v1";
const MODEL = process.env.OPENAI_MODEL ?? "llama-3.3-70b-versatile";
// Vision needs a multimodal model; Groq's Llama 4 Scout is the free default.
const VISION_MODEL =
  process.env.OPENAI_VISION_MODEL ?? "meta-llama/llama-4-scout-17b-16e-instruct";

let client: OpenAI | null = null;

// Accept either name so the same code works for Groq or OpenAI.
function getApiKey(): string | undefined {
  return process.env.OPENAI_API_KEY ?? process.env.GROQ_API_KEY;
}

function getClient(): OpenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  if (!client) {
    // 25s ceiling keeps us under the 15s p95 target with headroom (AC-16),
    // and turns a hung upstream into a catchable timeout (AC-14).
    client = new OpenAI({
      apiKey,
      baseURL: BASE_URL,
      timeout: 25_000,
      maxRetries: 1,
    });
  }
  return client;
}

export async function generateListing(
  input: ListingRequest
): Promise<ListingResponse> {
  console.info(`[openai] generateListing → ${MODEL}`);
  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.8,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(input) },
    ],
    // json_object mode is supported across OpenAI, Groq, OpenRouter and Gemini.
    // The exact shape is enforced by the prompt + zod parse below.
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("OpenAI returned an empty response");
  }

  // Validate the shape and the >= 3 selling points guarantee (AC-8).
  return listingResponseSchema.parse(JSON.parse(raw));
}

/** Generate a product description from an image via a vision model (AC-19). */
export async function describeImageToDescription(
  input: DescribeImageRequest
): Promise<string> {
  console.info(
    `[openai] describeImage (${input.images.length} image(s)) → ${VISION_MODEL}`
  );
  const completion = await getClient().chat.completions.create({
    model: VISION_MODEL,
    temperature: 0.6,
    messages: [
      { role: "system", content: VISION_SYSTEM_PROMPT },
      {
        role: "user",
        content: [
          { type: "text", text: VISION_USER_PROMPT },
          // Attach every uploaded image so the model sees all angles.
          ...input.images.map((url) => ({
            type: "image_url" as const,
            image_url: { url },
          })),
        ],
      },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Vision model returned an empty description");
  return text;
}

/**
 * Rewrite/enhance an existing description for the marketplace + tone, and return
 * a summary of the improvements made (AC-22).
 */
export async function improveDescription(
  input: ImproveDescriptionRequest
): Promise<ImproveDescriptionResponse> {
  console.info(`[openai] improveDescription → ${MODEL}`);
  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.7,
    messages: [
      { role: "system", content: IMPROVE_SYSTEM_PROMPT },
      { role: "user", content: buildImproveDescriptionPrompt(input) },
    ],
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Model returned an empty response");

  // Enforce the { improvedDescription, improvements[] } contract.
  return improveDescriptionResponseSchema.parse(JSON.parse(raw));
}
