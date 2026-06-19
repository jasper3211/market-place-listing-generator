"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import {
  CONDITIONS,
  MARKETPLACES,
  TONES,
} from "@/types/listing";
import {
  updateListingRequestSchema,
  type SavedListing,
  type UpdateListingRequest,
} from "@/types/saved-listing";
import type { ToastVariant } from "@/components/ui/toast";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { IconSelect } from "@/components/icon-select";

// Local form shape: numbers/arrays held as strings for the inputs.
interface EditState {
  product_name: string;
  product_description: string;
  condition: string;
  price: string;
  marketplace: string;
  tone: string;
  generated_title: string;
  generated_description: string;
  selling_points: string; // one per line
}

function toState(l: SavedListing): EditState {
  return {
    product_name: l.product_name,
    product_description: l.product_description,
    condition: l.condition,
    price: String(l.price),
    marketplace: l.marketplace,
    tone: l.tone,
    generated_title: l.generated_title,
    generated_description: l.generated_description,
    selling_points: l.selling_points.join("\n"),
  };
}

/** Build the API payload from form state (trim + parse), or null if malformed. */
function toPayload(s: EditState): UpdateListingRequest | null {
  const parsed = updateListingRequestSchema.safeParse({
    product_name: s.product_name,
    product_description: s.product_description,
    condition: s.condition,
    price: Number(s.price),
    marketplace: s.marketplace,
    tone: s.tone,
    generated_title: s.generated_title,
    generated_description: s.generated_description,
    selling_points: s.selling_points
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean),
  });
  return parsed.success ? parsed.data : null;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function EditListingModal({
  listing,
  open,
  onClose,
  onSaved,
  notify,
}: {
  listing: SavedListing;
  open: boolean;
  onClose: () => void;
  onSaved: (updated: SavedListing) => void;
  notify: (message: string, variant?: ToastVariant) => void;
}) {
  const [form, setForm] = useState<EditState>(() => toState(listing));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Reset the form whenever a different listing is opened.
  useEffect(() => {
    setForm(toState(listing));
    setError(null);
  }, [listing]);

  function set<K extends keyof EditState>(key: K, value: EditState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setError(null);
    const payload = toPayload(form);
    if (!payload) {
      setError("Please fill in all required fields with valid values.");
      return;
    }

    // Change detection — compare against the original row's editable fields.
    // Both sides go through the same schema so key order/trimming line up.
    const original = updateListingRequestSchema.safeParse(listing);
    if (
      original.success &&
      JSON.stringify(original.data) === JSON.stringify(payload)
    ) {
      notify("No changes detected. Please make a change to save.", "warning");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/listings/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "We couldn't update this listing.");
        return;
      }
      const { listing: updated } = (await res.json()) as { listing: SavedListing };
      onSaved(updated);
      notify("Listing updated successfully.");
      onClose();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Listing"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-[var(--color-destructive)] bg-red-50 p-3 text-sm text-[var(--color-destructive)]"
          >
            {error}
          </p>
        )}

        <Field label="Product Name">
          <Input
            value={form.product_name}
            onChange={(e) => set("product_name", e.target.value)}
          />
        </Field>
        <Field label="Product Description">
          <Textarea
            value={form.product_description}
            onChange={(e) => set("product_description", e.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Condition">
            <IconSelect
              value={form.condition}
              onValueChange={(v) => set("condition", v)}
              options={CONDITIONS}
            />
          </Field>
          <Field label="Price">
            <Input
              type="number"
              min={0}
              step="0.01"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </Field>
          <Field label="Marketplace">
            <IconSelect
              value={form.marketplace}
              onValueChange={(v) => set("marketplace", v)}
              options={MARKETPLACES}
            />
          </Field>
          <Field label="Tone">
            <IconSelect
              value={form.tone}
              onValueChange={(v) => set("tone", v)}
              options={TONES}
            />
          </Field>
        </div>

        <hr className="border-[var(--color-border)]" />

        <Field label="Generated Title">
          <Input
            value={form.generated_title}
            onChange={(e) => set("generated_title", e.target.value)}
          />
        </Field>
        <Field label="Generated Description">
          <Textarea
            rows={6}
            value={form.generated_description}
            onChange={(e) => set("generated_description", e.target.value)}
          />
        </Field>
        <Field label="Selling Points (one per line)">
          <Textarea
            rows={5}
            value={form.selling_points}
            onChange={(e) => set("selling_points", e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}
