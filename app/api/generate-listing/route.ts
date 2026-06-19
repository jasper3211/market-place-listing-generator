import { NextResponse } from "next/server";
import { listingRequestSchema } from "@/types/listing";
import { generateListing } from "@/lib/openai";
import { aiErrorResponse } from "@/lib/api-errors";

// Generation runs on the Node.js runtime (OpenAI SDK) and is never statically cached.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/generate-listing
 * Validate the body (AC-7), call OpenAI server-side (AC-6/AC-8/AC-15),
 * and return a friendly error on failure (AC-14). No OpenAI call on invalid input.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = listingRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const field = first?.path.join(".") || "input";
    return NextResponse.json(
      { error: `Invalid ${field}: ${first?.message ?? "validation failed"}` },
      { status: 400 }
    );
  }

  try {
    const listing = await generateListing(parsed.data);
    return NextResponse.json(listing, { status: 200 });
  } catch (err) {
    // Log the real cause server-side; never leak internals to the client.
    console.error("generate-listing failed:", err);

    return aiErrorResponse(err, {
      configuredMsg:
        "The listing service is not configured. Please set OPENAI_API_KEY.",
      fallbackMsg:
        "We couldn't generate your listing right now. Please try again.",
    });
  }
}
