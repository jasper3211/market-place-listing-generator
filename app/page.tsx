"use client";

import { AlertCircle, ClipboardList, Loader2, Sparkles } from "lucide-react";
import { useListingGenerator } from "@/hooks/use-listing-generator";
import { ListingForm } from "@/components/listing-form";
import { ListingPreview } from "@/components/listing-preview";
import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function CardTitleRow({
  icon,
  title,
  subtitle,
  badge,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-primary)]">
          {icon}
        </span>
        <div>
          <h2 className="text-lg font-semibold leading-tight">{title}</h2>
          <p className="text-sm text-[var(--color-muted-foreground)]">{subtitle}</p>
        </div>
      </div>
      {badge}
    </div>
  );
}

export default function HomePage() {
  const { listing, isLoading, error, generate, regenerate, lastInput } =
    useListingGenerator();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Form */}
          <Card>
            <CardTitleRow
              icon={<ClipboardList className="h-5 w-5" />}
              title="Product Details"
              subtitle="Add your product information and let AI help you create the perfect listing."
            />
            <CardContent className="p-6">
              <ListingForm onGenerate={generate} isLoading={isLoading} />
            </CardContent>
          </Card>

          {/* Preview — extra purple border + glow to feel special */}
          <Card className="border-[var(--preview-border)] shadow-[var(--preview-shadow)]">
            <CardTitleRow
              icon={<Sparkles className="h-5 w-5" />}
              title="Generated Listing Preview"
              subtitle="Review your AI-generated listing below."
              badge={
                listing && !error ? (
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-[var(--color-accent-foreground)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />
                    Generated just now
                  </span>
                ) : undefined
              }
            />
            <CardContent className="p-6">
              {error && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-lg border border-[var(--color-destructive)] bg-red-50 p-3 text-sm text-[var(--color-destructive)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="space-y-2">
                    <p>{error}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={regenerate}
                      disabled={isLoading || !listing}
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              )}

              {isLoading && !listing && (
                <div className="flex flex-col items-center justify-center gap-3 py-20 text-[var(--color-muted-foreground)]">
                  <Loader2 className="h-8 w-8 animate-spin text-[var(--color-primary)]" />
                  <p className="text-sm">Crafting your listing…</p>
                </div>
              )}

              {listing && (
                <ListingPreview
                  listing={listing}
                  productInput={lastInput}
                  isLoading={isLoading}
                  onRegenerate={regenerate}
                />
              )}

              {!listing && !isLoading && !error && (
                <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-primary)]">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <p className="text-base font-semibold text-[var(--color-foreground)]">
                    Ready to Generate
                  </p>
                  <p className="max-w-xs text-sm text-[var(--color-muted-foreground)]">
                    Complete the product details and click{" "}
                    <strong>Generate Listing</strong>. Your AI-generated
                    marketplace listing will appear here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
