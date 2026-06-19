import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateListingRequestSchema } from "@/types/saved-listing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

/** PATCH /api/listings/[id] — update an editable listing the user owns. */
export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = updateListingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid listing data." },
      { status: 400 }
    );
  }

  // .eq("user_id") is belt-and-suspenders on top of RLS.
  const { data, error } = await supabase
    .from("listings")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    console.error("update listing failed:", error);
    return NextResponse.json(
      { error: "We couldn't update this listing." },
      { status: 404 }
    );
  }
  return NextResponse.json({ listing: data }, { status: 200 });
}

/** DELETE /api/listings/[id] — delete a listing the user owns. */
export async function DELETE(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("delete listing failed:", error);
    return NextResponse.json(
      { error: "We couldn't delete this listing." },
      { status: 500 }
    );
  }
  return new NextResponse(null, { status: 204 });
}
