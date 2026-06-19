"use client";

import type { LucideIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

interface IconSpec {
  Icon: LucideIcon;
  className?: string;
}

interface IconSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly string[];
  /** Optional per-option icon (e.g. brand/tone icons). Omit for plain lists. */
  getIcon?: (value: string) => IconSpec | undefined;
  placeholder?: string;
  invalid?: boolean;
}

function OptionLabel({ icon, label }: { icon?: IconSpec; label: string }) {
  if (!icon) return <>{label}</>;
  const { Icon, className } = icon;
  return (
    <span className="flex items-center gap-2">
      <Icon className={`h-4 w-4 ${className ?? ""}`} />
      {label}
    </span>
  );
}

/** Controlled shadcn select with optional per-option icons (DRY across fields). */
export function IconSelect({
  value,
  onValueChange,
  options,
  getIcon,
  placeholder = "Select…",
  invalid,
}: IconSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger aria-invalid={invalid}>
        {value ? (
          <OptionLabel icon={getIcon?.(value)} label={value} />
        ) : (
          <span className="text-[var(--color-muted-foreground)]">{placeholder}</span>
        )}
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt} value={opt}>
            <OptionLabel icon={getIcon?.(opt)} label={opt} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
