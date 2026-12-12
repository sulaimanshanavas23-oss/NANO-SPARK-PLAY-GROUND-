"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { buttonClass } from "@/components/shared/button";
import { assets } from "@/src/lib/assets";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Could not update the password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Could not reach the authentication service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const invalidLink = token.length < 20;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbfaf7] px-5 py-10 text-ink">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.28]" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-spark-yellow/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-spark-yellow/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-[440px]">
        <Link href="/" className="mb-7 inline-flex items-center gap-3" aria-label="Nano Spark home">
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm">
            <Image
              src={assets.branding.mark}
              alt="Nano Spark"
              fill
              sizes="40px"
              className="object-contain p-1"
              priority
            />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[17px] font-bold tracking-tight">
              Nano <span className="text-spark-dark">Spark</span>
            </span>
            <span className="mt-1 block text-[8.5px] font-semibold uppercase tracking-[0.24em] text-ink-muted/60">
              Admin console
            </span>
          </span>
        </Link>

        <p className="inline-flex items-center gap-2 rounded-full border border-spark-yellow/40 bg-spark-yellow/10 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-spark-dark">
          <KeyRound className="h-3.5 w-3.5" /> Password reset
        </p>

        <h1 className="mt-4 text-balance text-[2rem] leading-[1.05]">
          Choose a <span className="text-spark-dark">new password</span>
        </h1>

        <div className="mt-6 rounded-3xl border border-ink/[0.08] bg-white p-5 shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)] sm:p-7">
          {invalidLink ? (
            <div className="space-y-4">
              <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                This reset link is missing or invalid. Request a new link from
                the admin sign-in page.
              </p>
              <Link href="/admin" className={buttonClass("primary", "md", "w-full")}>
                Back to sign in <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : done ? (
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> Updated
              </span>
              <p className="text-[12px] leading-relaxed text-ink-muted">
                Your admin password has been updated and all previous sessions
                have been invalidated. Sign in with your new password to
                continue.
              </p>
              <Link href="/admin" className={buttonClass("primary", "md", "w-full")}>
                Continue to sign in <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3.5">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                  <Lock className="h-3 w-3" /> New password
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    disabled={busy}
                    className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 pr-11 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted/60 transition-colors hover:bg-ink/[0.04] hover:text-ink"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                  <ShieldCheck className="h-3 w-3" /> Confirm password
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Re-enter your new password"
                  disabled={busy}
                  className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white disabled:opacity-60"
                />
              </label>

              {error && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className={buttonClass("primary", "md", "w-full")}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                Update password
              </button>
            </form>
          )}
        </div>

        <Link
          href="/admin"
          className="mt-5 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" /> Back to admin sign in
        </Link>
      </div>
    </div>
  );
}
