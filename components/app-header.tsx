import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthNav } from "@/components/auth/auth-nav";

/** Top app bar: gradient logo, title/subtitle, and auth-aware actions. */
export function AppHeader() {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-card)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-sm">
            <Sparkles className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              AI Marketplace Listing Generator
            </h1>
            <p className="hidden text-sm text-[var(--color-muted-foreground)] sm:block">
              Generate marketplace-ready listings using AI
            </p>
          </div>
        </Link>

        <AuthNav />
      </div>
    </header>
  );
}
