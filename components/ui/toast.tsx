"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export type ToastVariant = "success" | "warning";

interface ToastProps {
  message: string;
  open: boolean;
  onClose: () => void;
  variant?: ToastVariant;
}

/** Minimal dark toast pinned to the bottom-center, with a manual close button. */
export function Toast({ message, open, onClose, variant = "success" }: ToastProps) {
  if (!open) return null;
  const Icon = variant === "warning" ? AlertTriangle : CheckCircle2;
  const iconColor =
    variant === "warning" ? "text-amber-400" : "text-[var(--color-success)]";
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div className="flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">
        <Icon className={`h-5 w-5 ${iconColor}`} />
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="ml-2 rounded-md p-0.5 text-slate-400 transition-colors hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
