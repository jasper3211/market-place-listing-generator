"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Coffee,
  Facebook,
  Loader2,
  ShoppingBag,
  Smile,
  Sparkles,
  Tag,
  Wand2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ImageUpload } from "@/components/image-upload";
import { useDescriptionAi } from "@/hooks/use-description-ai";
import {
  CONDITIONS,
  DEFAULT_MARKETPLACE,
  DEFAULT_TONE,
  DESCRIPTION_MAX,
  IMPROVE_DESCRIPTION_MIN,
  NAME_MAX,
  MARKETPLACES,
  TONES,
  listingRequestSchema,
  type Marketplace,
  type Tone,
  type ListingRequest,
} from "@/types/listing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { IconSelect } from "@/components/icon-select";

const MARKETPLACE_META: Record<Marketplace, { icon: LucideIcon; color: string }> = {
  "Facebook Marketplace": { icon: Facebook, color: "text-[#1877f2]" },
  Carousell: { icon: ShoppingBag, color: "text-[#ff4d4f]" },
  eBay: { icon: Tag, color: "text-[#e53238]" },
};

const TONE_ICON: Record<Tone, LucideIcon> = {
  Professional: Briefcase,
  Casual: Coffee,
  Friendly: Smile,
  "Urgent Sale": Zap,
};

interface ListingFormProps {
  onGenerate: (data: ListingRequest) => void;
  isLoading: boolean;
}

function Asterisk() {
  return <span className="text-[var(--color-destructive)]"> *</span>;
}

function Helper({ error, hint }: { error?: string; hint: string }) {
  return (
    <p
      className={
        error
          ? "text-xs text-[var(--color-destructive)]"
          : "text-xs text-[var(--color-muted-foreground)]"
      }
    >
      {error ?? hint}
    </p>
  );
}

export function ListingForm({ onGenerate, isLoading }: ListingFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ListingRequest>({
    resolver: zodResolver(listingRequestSchema),
    defaultValues: {
      name: "",
      description: "",
      condition: "",
      price: undefined as unknown as number,
      marketplace: DEFAULT_MARKETPLACE,
      tone: DEFAULT_TONE,
    },
  });

  const [images, setImages] = useState<string[]>([]);
  const [improvements, setImprovements] = useState<string[] | null>(null);
  const [showImprovements, setShowImprovements] = useState(true);
  const [improveError, setImproveError] = useState<string | null>(null);
  // The exact text the AI last produced. We block re-improving it (which would
  // just re-wrap/duplicate the same content) until the user edits it again.
  const [lastImproved, setLastImproved] = useState<string | null>(null);
  const { describeFromImages, improve, isDescribing, isImproving, error, clearError } =
    useDescriptionAi();

  const descriptionField = register("description");
  const description = watch("description") ?? "";
  const descLength = description.length;
  const name = watch("name") ?? "";
  const nameLength = name.length;
  const busy = isLoading || isDescribing || isImproving;

  const trimmedDescription = description.trim();
  const hasEnoughText = trimmedDescription.length >= IMPROVE_DESCRIPTION_MIN;
  // True once we've improved this exact text and it hasn't been edited since.
  const alreadyImproved =
    lastImproved !== null && trimmedDescription === lastImproved.trim();
  // Enabled only with meaningful, not-already-improved text.
  const canImprove = hasEnoughText && !alreadyImproved;

  async function handleDescribeImages() {
    if (images.length === 0) return;
    const result = await describeFromImages(images);
    if (result) setValue("description", result, { shouldValidate: true });
  }

  async function handleImproveDescription() {
    // Ignore clicks while a request is already running (no duplicate requests).
    if (isImproving) return;
    const current = (getValues("description") ?? "").trim();
    // Inline guard — never call the API without a valid description (AC-22).
    if (current.length < IMPROVE_DESCRIPTION_MIN) {
      setImproveError("Please enter a product description first.");
      return;
    }
    // Don't re-improve text the AI just produced — ask the user to edit first.
    if (lastImproved !== null && current === lastImproved.trim()) {
      setImproveError("Edit the description before improving it again.");
      return;
    }
    setImproveError(null);
    // Pass the rest of the listing as context so the rewrite is grounded in the
    // real item. Price may be NaN (empty field) → omit it.
    const priceValue = getValues("price");
    const result = await improve({
      description: getValues("description") ?? "",
      name: getValues("name") ?? "",
      condition: getValues("condition") ?? "",
      price: Number.isFinite(priceValue) ? priceValue : undefined,
      marketplace: getValues("marketplace"),
      tone: getValues("tone"),
    });
    if (result) {
      setValue("description", result.improvedDescription, { shouldValidate: true });
      setLastImproved(result.improvedDescription);
      setImprovements(result.improvements);
      setShowImprovements(true);
    }
  }

  return (
    <form onSubmit={handleSubmit(onGenerate)} className="space-y-5" noValidate>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Label>Product Images</Label>
          <span className="rounded-full bg-[var(--color-muted)] px-2 py-0.5 text-xs font-medium text-[var(--color-muted-foreground)]">
            Optional but recommended
          </span>
        </div>
        <ImageUpload
          values={images}
          onChange={(v) => {
            setImages(v);
            clearError();
          }}
          onGenerateDescription={handleDescribeImages}
          isAnalyzing={isDescribing}
          disabled={busy}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">
          Product Name
          <Asterisk />
        </Label>
        <div className="relative">
          <Input
            id="name"
            maxLength={NAME_MAX}
            placeholder="e.g. Logitech G Pro Wireless Gaming Mouse"
            aria-invalid={!!errors.name}
            className="pr-16"
            {...register("name")}
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--color-muted-foreground)]">
            {nameLength}/{NAME_MAX}
          </span>
        </div>
        <Helper error={errors.name?.message} hint="Required" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          maxLength={DESCRIPTION_MAX}
          placeholder="Lightly used for a few months. Comes with original box, cable, and receiver."
          {...descriptionField}
          onChange={(e) => {
            descriptionField.onChange(e);
            // Editing clears the "already improved" guard message.
            if (improveError) setImproveError(null);
          }}
        />
        <p className="text-right text-xs text-[var(--color-muted-foreground)]">
          {descLength}/{DESCRIPTION_MAX}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            className="sm:flex-1"
            onClick={handleImproveDescription}
            disabled={busy || !canImprove}
          >
            {isImproving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Improving Description…
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" /> Improve Description with AI
                <Sparkles className="h-4 w-4" />
              </>
            )}
          </Button>
          <p className="text-xs text-[var(--color-muted-foreground)] sm:flex-1">
            {!hasEnoughText
              ? "Enter a product description before using AI improvement."
              : alreadyImproved
                ? "Already improved — edit the description to improve it again."
                : "Make it more engaging, clear and persuasive"}
          </p>
        </div>

        {improveError && (
          <p role="alert" className="text-xs text-[var(--color-destructive)]">
            {improveError}
          </p>
        )}

        {improvements && improvements.length > 0 && (
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]/40">
            <button
              type="button"
              onClick={() => setShowImprovements((s) => !s)}
              className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium"
              aria-expanded={showImprovements}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                Improvements Made
              </span>
              {showImprovements ? (
                <ChevronUp className="h-4 w-4 text-[var(--color-muted-foreground)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--color-muted-foreground)]" />
              )}
            </button>
            {showImprovements && (
              <ul className="space-y-1.5 px-3 pb-3">
                {improvements.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-[var(--color-muted-foreground)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>
            Condition
            <Asterisk />
          </Label>
          <Controller
            control={control}
            name="condition"
            render={({ field }) => (
              <IconSelect
                value={field.value}
                onValueChange={field.onChange}
                options={CONDITIONS}
                placeholder="Select condition"
                invalid={!!errors.condition}
              />
            )}
          />
          <Helper error={errors.condition?.message} hint="Required" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="price">
            Price
            <Asterisk />
          </Label>
          <Input
            id="price"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            placeholder="79.99"
            aria-invalid={!!errors.price}
            {...register("price", { valueAsNumber: true })}
          />
          <Helper error={errors.price?.message} hint="Enter a non-negative number" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Marketplace</Label>
          <Controller
            control={control}
            name="marketplace"
            render={({ field }) => (
              <IconSelect
                value={field.value}
                onValueChange={field.onChange}
                options={MARKETPLACES}
                getIcon={(v) => ({
                  Icon: MARKETPLACE_META[v as Marketplace].icon,
                  className: MARKETPLACE_META[v as Marketplace].color,
                })}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Tone</Label>
          <Controller
            control={control}
            name="tone"
            render={({ field }) => (
              <IconSelect
                value={field.value}
                onValueChange={field.onChange}
                options={TONES}
                getIcon={(v) => ({
                  Icon: TONE_ICON[v as Tone],
                  className: "text-[var(--color-primary)]",
                })}
              />
            )}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[var(--color-destructive)] bg-red-50 p-3 text-sm text-[var(--color-destructive)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-1">
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              Generate Listing
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
