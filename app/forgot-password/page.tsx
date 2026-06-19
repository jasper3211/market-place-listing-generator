"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/types/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthError, AuthField, AuthNotice } from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordInput) {
    if (!isSupabaseConfigured) {
      setFormError("Supabase isn't configured yet. Add your project keys to .env.local.");
      return;
    }
    setFormError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    });
    setLoading(false);
    if (error) {
      setFormError("We couldn't send the reset email. Please try again.");
      return;
    }
    setSent(true);
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <Link href="/login" className="font-medium text-[var(--color-primary)]">
          Back to log in
        </Link>
      }
    >
      {sent ? (
        <AuthNotice message="If an account exists for that email, a password reset link is on its way." />
      ) : (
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
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
