"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ClipboardList, LogOut, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";

/**
 * Auth-aware header actions. Logged out → Log in / Sign up. Logged in →
 * "My Listings" + a profile menu with Logout. Renders nothing until Supabase
 * is configured, preserving the original header.
 */
export function AuthNav() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Close the profile menu on outside click.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    router.push("/login");
    router.refresh();
  }

  // Not configured → keep the original "Powered by AI" pill.
  if (!isSupabaseConfigured) {
    return (
      <div className="hidden items-center gap-2 rounded-full bg-[var(--color-accent)] px-3 py-1.5 sm:flex">
        <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
        <span className="text-sm font-medium text-[var(--color-accent-foreground)]">
          Powered by AI
        </span>
      </div>
    );
  }

  if (!ready) return <div className="h-10 w-24" aria-hidden />;

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login">
          <Button variant="ghost" size="sm">
            Log in
          </Button>
        </Link>
        <Link href="/register">
          <Button size="sm">Sign up</Button>
        </Link>
      </div>
    );
  }

  const initial = (user.email?.[0] ?? "U").toUpperCase();

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link href="/listings">
        <Button variant="ghost" size="sm" className="gap-1.5">
          <ClipboardList className="h-4 w-4" />
          <span className="hidden sm:inline">My Listings</span>
        </Button>
      </Link>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent)] text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white"
        >
          {initial}
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-11 z-20 w-56 overflow-hidden rounded-xl border border-[var(--card-border)] bg-[var(--color-card)] shadow-[var(--card-shadow)]"
          >
            <div className="border-b border-[var(--color-border)] px-4 py-3">
              <p className="text-xs text-[var(--color-muted-foreground)]">
                Signed in as
              </p>
              <p className="truncate text-sm font-medium">{user.email}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-[var(--color-destructive)] transition-colors hover:bg-[var(--color-accent)]"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
