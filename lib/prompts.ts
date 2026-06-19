import type { ListingRequest, Marketplace, Tone } from "@/types/listing";

/**
 * Prompt builder. The selected tone and marketplace are woven into the prompt
 * so the generated copy reflects both (AC-9). Pure string logic — no I/O.
 */

const TONE_GUIDANCE: Record<Tone, string> = {
  Professional:
    "Polished, trustworthy, and precise. Avoid slang. Lead with quality and reliability.",
  Casual:
    "Relaxed and conversational, like recommending it to a friend. Light and approachable.",
  Friendly:
    "Warm, upbeat, and encouraging. Use inviting language that builds rapport.",
  "Urgent Sale":
    "High-energy and time-sensitive. Stress scarcity and acting fast, without being spammy.",
};

const MARKETPLACE_GUIDANCE: Record<Marketplace, string> = {
  "Facebook Marketplace":
    "Local-buyer focused. Short, scannable, mobile-first. Friendly and direct; mention pickup/condition naturally.",
  Carousell:
    "Mobile-first community marketplace. Concise, hashtag-friendly title, casual but informative tone.",
  eBay:
    "Search-driven buyers. Keyword-rich title (brand, model, condition), detailed and structured description.",
};

/** System prompt: fixes the role and the structured-output contract. */
export const SYSTEM_PROMPT =
  "You are an expert e-commerce copywriter who writes high-converting product listings. " +
  "You always return a compelling title, a persuasive description, and at least 3 distinct selling points. " +
  "Respond ONLY with the requested JSON object.";

/** Vision: turn one or more product photos into a sales-ready description (AC-19). */
export const VISION_SYSTEM_PROMPT =
  "You are an expert e-commerce copywriter. Look at the product photo(s) and write a " +
  "detailed, accurate description a seller could use in a marketplace listing. " +
  "When several photos are provided, assume they show the SAME item from different " +
  "angles and combine the details visible across all of them into one description. " +
  "Describe what you can see: product type, apparent brand/model, colour, materials, " +
  "notable features, and visible condition. Do NOT invent specs you cannot see. " +
  "Return 2-4 short paragraphs of plain prose only — no headings, no bullet points.";

export const VISION_USER_PROMPT =
  "Write a single marketplace product description based on these photos of one item.";

/** System prompt for Improve Description: rewrite + explain the changes (AC-22). */
export const IMPROVE_SYSTEM_PROMPT =
  "You are an expert e-commerce copywriter and editor. You improve a seller's " +
  "product description and then explain the concrete changes you made. " +
  "Respond ONLY with the requested JSON object.";

/**
 * Rewrite an existing description for the chosen marketplace + tone, and return
 * a summary of the improvements made (AC-22). Folds in the product name,
 * condition, and price when available so the rewrite is grounded in the real
 * item. Asks for a JSON object so the client can show an "Improvements Made"
 * breakdown alongside the new text.
 */
export function buildImproveDescriptionPrompt(input: {
  description: string;
  marketplace: Marketplace;
  tone: Tone;
  name?: string;
  condition?: string;
  price?: number;
}): string {
  const { description, marketplace, tone, name, condition, price } = input;

  // Only include context lines the seller actually provided.
  const context = [
    name ? `- Name: ${name}` : null,
    condition ? `- Condition: ${condition}` : null,
    typeof price === "number" ? `- Price: ${price}` : null,
  ].filter(Boolean);

  return [
    `Improve the product description below for "${marketplace}".`,
    `Target a ${tone} tone — ${TONE_GUIDANCE[tone]}`,
    `Marketplace style: ${MARKETPLACE_GUIDANCE[marketplace]}`,
    ...(context.length
      ? ["", "Product context (weave in naturally, do not just list):", ...context]
      : []),
    "",
    "Improve grammar, spelling, clarity, readability, and persuasive appeal.",
    "Make it noticeably more compelling than the original while keeping every factual detail.",
    "Do not invent specifications that were not provided.",
    "Format the improved description as a scannable bulleted list:",
    "- Begin with ONE short, persuasive intro sentence (no bullet).",
    "- Then put each distinct product detail on its own line, each starting with the character '• ' (bullet + space).",
    "- One detail per bullet; keep bullets short and on-tone. Do NOT merge details into a paragraph.",
    "- Separate the intro sentence and the bullet block with a blank line.",
    "Also list the specific improvements you made as 3-6 short phrases, e.g. " +
      `"Fixed grammar and punctuation", "Improved readability", "Adjusted tone to ${tone}", "Optimized for ${marketplace}".`,
    "",
    "Original description:",
    description,
    "",
    "Return ONLY a json object with exactly this shape (no extra keys):",
    '{ "improvedDescription": string, "improvements": string[] }',
    "improvements MUST contain at least 3 items.",
  ].join("\n");
}

export function buildUserPrompt(input: ListingRequest): string {
  const { name, description, condition, price, marketplace, tone } = input;

  // When the seller wrote/curated a description, the generated listing must stay
  // faithful to it (same details, same format) so the output matches what they
  // see in the Description field. Only invent prose when there are no notes.
  const descriptionRequirement = description
    ? "- description: Base this DIRECTLY on the seller notes above. Keep EVERY " +
      "detail from the notes and preserve their formatting — if the notes use " +
      "bullet lines (starting with '•' or '-'), keep the same bulleted structure " +
      "and intro line. Refine wording for the chosen tone, but do not drop, " +
      "reorder away, contradict, or invent details."
    : "- description: 2-4 short paragraphs that sell the item in the chosen tone.";

  return [
    `Write a product listing for "${marketplace}".`,
    "",
    "Product details:",
    `- Name: ${name}`,
    `- Condition: ${condition}`,
    `- Price: ${price}`,
    description ? `- Seller notes: ${description}` : "- Seller notes: (none)",
    "",
    `Tone: ${tone} — ${TONE_GUIDANCE[tone]}`,
    `Marketplace style: ${marketplace} — ${MARKETPLACE_GUIDANCE[marketplace]}`,
    "",
    "Requirements:",
    "- title: a catchy, marketplace-appropriate headline.",
    descriptionRequirement,
    "- sellingPoints: 3 to 5 punchy bullet points, each a distinct benefit.",
    "Do not invent specifications that were not provided.",
    "",
    "Return ONLY a json object with exactly this shape (no extra keys):",
    '{ "title": string, "description": string, "sellingPoints": string[] }',
    "sellingPoints MUST contain at least 3 items.",
  ].join("\n");
}
