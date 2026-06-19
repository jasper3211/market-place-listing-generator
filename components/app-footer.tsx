import { Lightbulb, ShieldCheck } from "lucide-react";

/** Footer: data-safety note on the left, a helpful tip banner on the right. */
export function AppFooter() {
  return (
    <footer className="border-t border-[var(--color-border)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-5 sm:flex-row sm:justify-between sm:px-6">
        <span className="flex items-center gap-1.5 text-sm text-[var(--color-muted-foreground)]">
          <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
          Your data is safe and never stored.
        </span>
        <div className="flex items-start gap-2 rounded-lg bg-[var(--color-accent)] px-3 py-2 text-sm text-[var(--color-accent-foreground)]">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">Tip:</strong> You can regenerate
            or improve the description until it&apos;s perfect for your listing.
          </span>
        </div>
      </div>
    </footer>
  );
}
