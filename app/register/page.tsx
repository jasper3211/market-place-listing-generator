"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { registerSchema, type RegisterInput } from "@/types/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { AuthError, AuthField, AuthNotice } from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const [formError, setFormError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegisterInput) {
    if (!isSupabaseConfigured) {
      setFormError("Supabase isn't configured yet. Add your project keys to .env.local.");
      return;
    }
    setFormError(null);
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/` },
    });
    setLoading(false);

    if (error) {
      setFormError(
        /already|registered|exists/i.test(error.message)
          ? "This email is already registered. Please proceed to the login page."
          : error.message
      );
      return;
    }
    // Supabase email-enumeration protection: signing up with an email that
    // already exists returns no error but a user with an empty identities
    // array (and no session). Treat that as "already registered".
    if (data.user && data.user.identities?.length === 0) {
      setFormError("This email is already registered. Please proceed to the login page.");
      return;
    }
    // New account created. With email confirmation off, Supabase returns a
    // session and would auto-login — but we don't want to drop the user on the
    // dashboard. Clear that session and show the success panel so the user logs
    // in explicitly (no redirect).
    if (data.session) {
      await supabase.auth.signOut();
    }
    setRegistered(true);
  }

  // After a successful signup we don't redirect — show a confirmation panel and
  // let the user click through to the login page themselves.
  if (registered) {
    return (
      <AuthCard
        title="Account created!"
        subtitle="Your account is ready. Please log in to continue."
      >
        <div className="space-y-4">
          <AuthNotice message="Your account was created successfully. Please proceed to the login page to sign in." />
          <Link href="/login" className="block">
            <Button size="lg" className="w-full">
              Go to login
            </Button>
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Save your generated listings and manage them anytime."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[var(--color-primary)]">
            Log in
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
        <AuthField
          id="password"
          type="password"
          label="Password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <AuthField
          id="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
