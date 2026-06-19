import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveListingRequestSchema } from "@/types/saved-listing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/listings — the signed-in user's saved listings, newest first. */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  // RLS also enforces ownership; the filter keeps the query tight.
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("list listings failed:", error);
    return NextResponse.json(
      { error: "Could not load your listings." },
      { status: 500 }
    );
  }
  return NextResponse.json({ listings: data }, { status: 200 });
}

/** POST /api/listings — save a generated listing for the signed-in user. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to save listings." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = saveListingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid listing data." },
      { status: 400 }
    );
  }

  const { product, generated } = parsed.data;
  const { data, error } = await supabase
    .from("listings")
    .insert({
      user_id: user.id,
      product_name: product.name,
      product_description: product.description ?? "",
      condition: product.condition,
      price: product.price,
      marketplace: product.marketplace,
      tone: product.tone,
      generated_title: generated.title,
      generated_description: generated.description,
      selling_points: generated.sellingPoints,
    })
    .select("id")
    .single();

  if (error) {
    console.error("save listing failed:", error);
    return NextResponse.json(
      { error: "We couldn't save your listing. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}
