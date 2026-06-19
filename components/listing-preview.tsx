"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Copy, Loader2, RefreshCw, Save } from "lucide-react";
import type { ListingRequest, ListingResponse } from "@/types/listing";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";

interface ListingPreviewProps {
  listing: ListingResponse;
  productInput: ListingRequest | null;
  isLoading: boolean;
  onRegenerate: () => void;
}

/** Flatten the listing into copy-paste-ready plain text (AC-13). */
function toPlainText({ title, description, sellingPoints }: ListingResponse): string {
  const points = sellingPoints.map((p) => `• ${p}`).join("\n");
  return `${title}\n\n${description}\n\n${points}`;
}

interface SectionProps {
  label: string;
  onCopy: () => void;
  children: React.ReactNode;
}

function Section({ label, onCopy, children }: SectionProps) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--color-primary)]">
          {label}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label}`}
          className="rounded-md p-1 text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-primary)]"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
      {children}
    </div>
  );
}

export function ListingPreview({
  listing,
  productInput,
  isLoading,
  onRegenerate,
}: ListingPreviewProps) {
  const router = useRouter();
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // A fresh/regenerated listing is unsaved again.
  useEffect(() => {
    setSaved(false);
  }, [listing]);

  const copy = useCallback(async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(message);
      setTimeout(() => setToast(null), 2500);
    } catch {
      setToast(null);
    }
  }, []);

  async function saveListing() {
    if (!productInput || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: productInput, generated: listing }),
      });
      // Not signed in → send them to log in, then back here.
      if (res.status === 401) {
        router.push("/login?redirectedFrom=/");
        return;
      }
      if (!res.ok) {
        setToast("Couldn't save the listing. Please try again.");
        setTimeout(() => setToast(null), 2500);
        return;
      }
      setSaved(true);
      setToast("Listing saved to My Listings!");
      setTimeout(() => setToast(null), 2500);
    } catch {
      setToast("Couldn't save the listing. Please try again.");
      setTimeout(() => setToast(null), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Section
        label="Title"
        onCopy={() => copy(listing.title, "Title copied to clipboard!")}
      >
        <h3 className="text-lg font-semibold leading-snug">{listing.title}</h3>
      </Section>

      <Section
        label="Description"
        onCopy={() =>
          copy(listing.description, "Description copied to clipboard!")
        }
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {listing.description}
        </p>
      </Section>

      <Section
        label="Selling Points"
        onCopy={() =>
          copy(
            listing.sellingPoints.map((p) => `• ${p}`).join("\n"),
            "Selling points copied to clipboard!"
          )
        }
      >
        <ul className="space-y-2">
          {listing.sellingPoints.map((point, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </Section>

      <div className="space-y-3 pt-1">
        <Button
          className="w-full"
          onClick={saveListing}
          disabled={isLoading || saving || saved}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <Check className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saved ? "Saved" : "Save Listing"}
        </Button>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button variant="outline" onClick={onRegenerate} disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Regenerate
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              copy(toPlainText(listing), "Listing copied to clipboard!")
            }
            disabled={isLoading}
          >
            <Copy className="h-4 w-4" />
            Copy Listing
          </Button>
        </div>
      </div>

      <Toast
        message={toast ?? ""}
        open={toast !== null}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
