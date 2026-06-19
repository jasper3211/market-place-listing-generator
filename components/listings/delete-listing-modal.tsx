"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

/** Confirmation dialog before permanently deleting a listing. */
export function DeleteListingModal({
  open,
  onClose,
  onConfirm,
  deleting,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  deleting: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Delete Listing"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={deleting}>
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            Delete
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed">
        Are you sure you want to delete this listing?
      </p>
      <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
        This action cannot be undone.
      </p>
    </Modal>
  );
}
