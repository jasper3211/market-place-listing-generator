import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

/**
 * Centered auth shell — branded logo + a Product-Details-style card so the
 * login/register screens feel like a natural extension of the app.
 */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-3"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-sm">
            <Sparkles className="h-6 w-6" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            AI Marketplace Listing Generator
          </span>
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="mb-6 space-y-1 text-center">
            <h1 className="text-xl font-semibold leading-tight">{title}</h1>
            <p className="text-sm text-[var(--color-muted-foreground)]">
              {subtitle}
            </p>
          </div>
          {children}
        </Card>

        {footer && (
          <p className="mt-6 text-center text-sm text-[var(--color-muted-foreground)]">
            {footer}
          </p>
        )}
      </div>
    </main>
  );
}
