import { NextResponse } from "next/server";

/**
 * Shared error mapping for the AI API routes (generate-listing,
 * improve-description, describe-image). Centralizes the behavior that was
 * previously duplicated in each route's catch block (AC-14/AC-20/AC-23):
 *
 * - A missing OPENAI_API_KEY surfaces a "not configured" message with HTTP 503.
 * - Any other upstream failure surfaces a friendly fallback with HTTP 502.
 * - The raw `detail` is exposed ONLY in development; never in production,
 *   so server internals never leak to the client (AC-15).
 *
 * Pure mapping — the caller still logs the real cause server-side.
 */
export function aiErrorResponse(
  err: unknown,
  messages: { configuredMsg: string; fallbackMsg: string }
): NextResponse {
  const detail = err instanceof Error ? err.message : String(err);
  const missingKey = detail.includes("OPENAI_API_KEY");
  const isDev = process.env.NODE_ENV !== "production";

  return NextResponse.json(
    {
      error: missingKey ? messages.configuredMsg : messages.fallbackMsg,
      // Specific error exposed only in development for debugging.
      ...(isDev ? { detail } : {}),
    },
    { status: missingKey ? 503 : 502 }
  );
}
