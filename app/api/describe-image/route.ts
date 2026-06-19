import { NextResponse } from "next/server";
import {
  describeImageRequestSchema,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
  MAX_IMAGES,
} from "@/types/listing";
import { describeImageToDescription } from "@/lib/openai";
import { aiErrorResponse } from "@/lib/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Approx decoded byte size of a base64 data URL (AC-18 server-side check). */
function dataUrlByteSize(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

/**
 * POST /api/describe-image  { images: dataURL[] }
 * Validate format + count + size (AC-18), run Vision server-side (AC-19/AC-21),
 * return { description } or a friendly error (AC-20).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = describeImageRequestSchema.safeParse(body);
  if (!parsed.success) {
    const tooMany = parsed.error.issues.some((i) => i.code === "too_big");
    return NextResponse.json(
      {
        error: tooMany
          ? `Add up to ${MAX_IMAGES} images.`
          : "Please upload JPG, PNG, or WEBP images only.",
      },
      { status: 400 }
    );
  }

  // Enforce the per-image size cap on every uploaded image.
  if (parsed.data.images.some((img) => dataUrlByteSize(img) > MAX_IMAGE_BYTES)) {
    return NextResponse.json(
      { error: `Each image must be ${MAX_IMAGE_MB}MB or smaller.` },
      { status: 400 }
    );
  }

  try {
    const description = await describeImageToDescription(parsed.data);
    return NextResponse.json({ description }, { status: 200 });
  } catch (err) {
    console.error("describe-image failed:", err);

    return aiErrorResponse(err, {
      configuredMsg:
        "AI is not configured. Set OPENAI_API_KEY in .env.local and restart.",
      fallbackMsg: "We couldn't read that image. Please try another one.",
    });
  }
}
