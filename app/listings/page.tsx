import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { SavedListing } from "@/types/saved-listing";
import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListingsTable } from "@/components/listings/listings-table";

export const dynamic = "force-dynamic";

export default async function MyListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Middleware already gates this, but guard server-side too.
  if (!user) redirect("/login?redirectedFrom=/listings");

  const { data } = await supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });
  const listings = (data ?? []) as SavedListing[];

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Card>
          {/* Page header — same style as the main dashboard card */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-primary)]">
                <ClipboardList className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold leading-tight">
                  My Listings
                </h2>
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  View and manage the listings you&apos;ve saved.
                </p>
              </div>
            </div>
            <Link href="/">
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create Listing</span>
              </Button>
            </Link>
          </div>

          <CardContent className="p-6">
            <ListingsTable initialListings={listings} />
          </CardContent>
        </Card>
      </main>

      <AppFooter />
    </div>
  );
}
