"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import type { SavedListing } from "@/types/saved-listing";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
        {label}
      </p>
      <div className="text-sm">{value}</div>
    </div>
  );
}

/** Read-only view of a saved listing. */
export function ViewListingModal({
  listing,
  open,
  onClose,
}: {
  listing: SavedListing;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="View Listing"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Product Name" value={listing.product_name} />
          <Field label="Condition" value={listing.condition} />
          <Field label="Price" value={listing.price.toLocaleString()} />
          <Field label="Marketplace" value={listing.marketplace} />
          <Field label="Tone" value={listing.tone} />
        </div>

        <Field
          label="Product Description"
          value={
            <p className="whitespace-pre-wrap leading-relaxed">
              {listing.product_description || "—"}
            </p>
          }
        />

        <hr className="border-[var(--color-border)]" />

        <Field
          label="Generated Title"
          value={<p className="font-semibold">{listing.generated_title}</p>}
        />
        <Field
          label="Generated Description"
          value={
            <p className="whitespace-pre-wrap leading-relaxed">
              {listing.generated_description}
            </p>
          }
        />
        <Field
          label="Selling Points"
          value={
            <ul className="list-disc space-y-1 pl-5">
              {listing.selling_points.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          }
        />
      </div>
    </Modal>
  );
}
