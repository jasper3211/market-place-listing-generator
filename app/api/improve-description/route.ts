import { NextResponse } from "next/server";
import { improveDescriptionRequestSchema } from "@/types/listing";
import { improveDescription } from "@/lib/openai";
import { aiErrorResponse } from "@/lib/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/improve-description  { description, marketplace, tone }
 * Validate (AC-22), rewrite server-side (AC-21), return
 * { improvedDescription, improvements[] } or a friendly error (AC-23).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = improveDescriptionRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  try {
    const result = await improveDescription(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    // Log the real cause server-side; surface a friendly message to the client.
    console.error("improve-description failed:", err);

    return aiErrorResponse(err, {
      configuredMsg:
        "AI is not configured. Set OPENAI_API_KEY in .env.local and restart.",
      fallbackMsg:
        "We couldn't improve the description right now. Please try again.",
    });
  }
}
