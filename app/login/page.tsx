"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loginSchema, type LoginInput } from "@/types/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthError, AuthField } from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    if (!isSupabaseConfigured) {
      setFormError("Supabase isn't configured yet. Add your project keys to .env.local.");
      return;
    }
    setFormError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);
    setLoading(false);
    if (error) {
      setFormError("Invalid email or password. Please try again.");
      return;
    }
    const redirectedFrom = new URLSearchParams(window.location.search).get(
      "redirectedFrom"
    );
    router.push(redirectedFrom ?? "/");
    router.refresh();
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to save and manage your listings."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-[var(--color-primary)]">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && <AuthError message={formError} />}

        <AuthField
          id="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Password</span>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[var(--color-primary)]"
            >
              Forgot password?
            </Link>
          </div>
          <AuthField
            id="password"
            type="password"
            label=""
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
