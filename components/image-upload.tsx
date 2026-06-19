"use client";

import { useRef, useState } from "react";
import { Info, Loader2, Sparkles, UploadCloud, X } from "lucide-react";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_MB, MAX_IMAGES } from "@/types/listing";
import { fileToDataUrl, validateImageFile } from "@/lib/image";
import { Button } from "@/components/ui/button";

interface ImageUploadProps {
  values: string[];
  onChange: (next: string[]) => void;
  onGenerateDescription: () => void;
  isAnalyzing: boolean;
  disabled: boolean;
}

export function ImageUpload({
  values,
  onChange,
  onGenerateDescription,
  isAnalyzing,
  disabled,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const remaining = MAX_IMAGES - values.length;
  const atLimit = remaining <= 0;

  // Validate + read a batch of files, appending up to the remaining slots.
  async function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    // Reject non-images / oversized files; report the first problem found.
    for (const file of files) {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (files.length > remaining) {
      setError(
        `You can add ${remaining} more image${remaining === 1 ? "" : "s"} (max ${MAX_IMAGES}).`
      );
    } else {
      setError(null);
    }

    try {
      const dataUrls = await Promise.all(
        files.slice(0, remaining).map((f) => fileToDataUrl(f))
      );
      onChange([...values, ...dataUrls]);
    } catch {
      setError("Could not read one of those images. Please try again.");
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(index: number) {
    onChange(values.filter((_, i) => i !== index));
    setError(null);
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* One preview tile per uploaded image */}
        {values.map((src, i) => (
          <div
            key={i}
            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)]/40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Product preview ${i + 1}`}
              className="h-full w-full object-contain p-2"
            />
            <button
              type="button"
              onClick={() => removeAt(i)}
              disabled={disabled}
              aria-label={`Remove image ${i + 1}`}
              className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-slate-700 shadow-sm transition-colors hover:bg-white disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {/* Add tile — hidden once we hit the limit */}
        {!atLimit && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-3 text-center transition-colors disabled:opacity-50 ${
              dragging
                ? "border-[var(--color-primary)] bg-[var(--color-accent)]"
                : "border-[var(--color-border)] bg-[var(--color-muted)]/30 hover:border-[var(--color-primary)] hover:bg-[var(--color-accent)]"
            }`}
          >
            <UploadCloud className="h-6 w-6 text-[var(--color-primary)]" />
            <span className="text-xs font-medium">
              {values.length ? "Add more" : "Drag & drop or click"}
            </span>
            <span className="text-[10px] text-[var(--color-muted-foreground)]">
              JPG, PNG, WEBP up to {MAX_IMAGE_MB}MB
            </span>
          </button>
        )}
      </div>

      <p className="text-xs text-[var(--color-muted-foreground)]">
        {values.length}/{MAX_IMAGES} images
      </p>

      {error && (
        <p role="alert" className="text-xs text-[var(--color-destructive)]">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          type="button"
          variant="outline"
          className="sm:flex-1"
          onClick={onGenerateDescription}
          disabled={disabled || isAnalyzing || values.length === 0}
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Analyzing image
              {values.length > 1 ? "s" : ""}…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Generate Description from Image
              {values.length > 1 ? "s" : ""}
            </>
          )}
        </Button>
        <p className="flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)] sm:flex-1">
          <Info className="h-3.5 w-3.5 shrink-0" />
          AI will analyze your image{values.length > 1 ? "s" : ""} and create a description
        </p>
      </div>
    </div>
  );
}
