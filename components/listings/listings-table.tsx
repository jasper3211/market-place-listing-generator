"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import type { SavedListing } from "@/types/saved-listing";
import { Toast, type ToastVariant } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { ViewListingModal } from "@/components/listings/view-listing-modal";
import { EditListingModal } from "@/components/listings/edit-listing-modal";
import { DeleteListingModal } from "@/components/listings/delete-listing-modal";

type ModalState =
  | { type: "view" | "edit" | "delete"; listing: SavedListing }
  | null;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function IconButton({
  title,
  onClick,
  danger,
  children,
}: {
  title: string;
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`rounded-md p-2 text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-accent)] ${
        danger
          ? "hover:text-[var(--color-destructive)]"
          : "hover:text-[var(--color-primary)]"
      }`}
    >
      {children}
    </button>
  );
}

export function ListingsTable({
  initialListings,
}: {
  initialListings: SavedListing[];
}) {
  const [listings, setListings] = useState<SavedListing[]>(initialListings);
  const [modal, setModal] = useState<ModalState>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: ToastVariant } | null>(
    null
  );

  function notify(message: string, variant: ToastVariant = "success") {
    setToast({ message, variant });
    window.setTimeout(() => setToast(null), 2800);
  }

  async function confirmDelete() {
    if (modal?.type !== "delete") return;
    const id = modal.listing.id;
    setDeleting(true);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        notify("We couldn't delete this listing. Please try again.", "warning");
        return;
      }
      setListings((ls) => ls.filter((l) => l.id !== id));
      setModal(null);
      notify("Listing deleted successfully.");
    } catch {
      notify("We couldn't delete this listing. Please try again.", "warning");
    } finally {
      setDeleting(false);
    }
  }

  function handleSaved(updated: SavedListing) {
    setListings((ls) => ls.map((l) => (l.id === updated.id ? updated : l)));
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-primary)]">
          <Sparkles className="h-6 w-6" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold">No Listings Yet</p>
          <p className="max-w-md text-sm text-[var(--color-muted-foreground)]">
            You haven&apos;t saved any marketplace listings yet.
          </p>
        </div>
        <Link href="/">
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            Create Listing
          </Button>
        </Link>
        <Toast
          message={toast?.message ?? ""}
          variant={toast?.variant}
          open={toast !== null}
          onClose={() => setToast(null)}
        />
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
              <th className="py-3 pr-4 font-medium">Product Name</th>
              <th className="py-3 pr-4 font-medium">Marketplace</th>
              <th className="py-3 pr-4 font-medium">Tone</th>
              <th className="py-3 pr-4 font-medium">Created</th>
              <th className="py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((l) => (
              <tr
                key={l.id}
                className="border-b border-[var(--color-border)] last:border-0"
              >
                <td className="py-3 pr-4 font-medium">{l.product_name}</td>
                <td className="py-3 pr-4 text-[var(--color-muted-foreground)]">
                  {l.marketplace}
                </td>
                <td className="py-3 pr-4 text-[var(--color-muted-foreground)]">
                  {l.tone}
                </td>
                <td className="py-3 pr-4 text-[var(--color-muted-foreground)]">
                  {formatDate(l.created_at)}
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-1">
                    <IconButton
                      title="View"
                      onClick={() => setModal({ type: "view", listing: l })}
                    >
                      <Eye className="h-4 w-4" />
                    </IconButton>
                    <IconButton
                      title="Edit"
                      onClick={() => setModal({ type: "edit", listing: l })}
                    >
                      <Pencil className="h-4 w-4" />
                    </IconButton>
                    <IconButton
                      title="Delete"
                      danger
                      onClick={() => setModal({ type: "delete", listing: l })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal?.type === "view" && (
        <ViewListingModal
          listing={modal.listing}
          open
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "edit" && (
        <EditListingModal
          listing={modal.listing}
          open
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          notify={notify}
        />
      )}
      {modal?.type === "delete" && (
        <DeleteListingModal
          open
          deleting={deleting}
          onClose={() => setModal(null)}
          onConfirm={confirmDelete}
        />
      )}

      <Toast
        message={toast?.message ?? ""}
        variant={toast?.variant}
        open={toast !== null}
        onClose={() => setToast(null)}
      />
    </>
  );
}
