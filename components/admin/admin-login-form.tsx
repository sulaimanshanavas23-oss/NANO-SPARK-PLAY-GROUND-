"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/src/lib/store/app-provider";
import { buttonClass } from "@/components/shared/button";
import { assets } from "@/src/lib/assets";

const REMEMBER_KEY = "nano.admin.remember";
const REMEMBER_EMAIL_KEY = "nano.admin.email";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function AdminLoginForm() {
  const router = useRouter();
  const {
    profile,
    hydrated,
    cloudEnabled,
    signIn,
    signInWithGoogle,
    signOut,
  } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [pending, setPending] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedRemember = window.localStorage.getItem(REMEMBER_KEY) === "1";
      const savedEmail = window.localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedRemember) setRemember(true);
      if (savedEmail) setEmail(savedEmail);
    } catch {
      /* remember me is a progressive enhancement */
    }
  }, []);

  useEffect(() => {
    if (!redirecting) return;
    router.push("/dashboard");
    router.refresh();
  }, [redirecting, router]);

  function persistRemember(nextRemember: boolean, nextEmail: string) {
    try {
      if (nextRemember) {
        window.localStorage.setItem(REMEMBER_KEY, "1");
        window.localStorage.setItem(REMEMBER_EMAIL_KEY, nextEmail);
      } else {
        window.localStorage.removeItem(REMEMBER_KEY);
        window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      /* ignore private mode */
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setPending(true);
    const result = await signIn(email, password);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    persistRemember(remember, email.trim().toLowerCase());
    setRedirecting(true);
  }

  async function google() {
    setError(null);
    setMessage(null);
    setPending(true);
    const result = await signInWithGoogle();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.message) {
      setMessage(result.message);
      return;
    }
    setRedirecting(true);
  }

  function fillDemo() {
    setEmail("admin@nanospark.dev");
    setPassword("nanospark");
    setRemember(true);
    setError(null);
    setMessage("Demo credentials filled. Select Sign in to enter the console.");
  }

  function forgotPassword() {
    setError(null);
    setMessage(
      "Password resets are handled by your Nano Spark workspace administrator. Contact the team to restore access.",
    );
  }

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-[#fbfaf7] text-ink">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.28]" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-spark-yellow/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-spark-yellow/10 blur-3xl" />

      <header className="relative z-10 flex items-center justify-between gap-4 px-6 pt-6 sm:px-10 lg:px-12">
        <Link href="/" className="group flex items-center gap-3" aria-label="Nano Spark home">
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm">
            <Image
              src={assets.branding.mark}
              alt="Nano Spark"
              fill
              sizes="40px"
              className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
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

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3 py-2 text-[10px] font-semibold text-ink-muted shadow-sm backdrop-blur transition-colors hover:border-spark-yellow/60 hover:text-ink"
        >
          Back to campus <ArrowUpRight className="h-3 w-3" />
        </Link>
      </header>

      <div className="relative z-10 flex flex-1 items-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12">
        <div className="mx-auto w-full max-w-[420px]">
          <p className="inline-flex items-center gap-2 rounded-full border border-spark-yellow/40 bg-spark-yellow/10 px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-spark-dark">
            <ShieldCheck className="h-3.5 w-3.5" />
            Administrator access
          </p>

          <h1 className="mt-5 text-balance text-[2.25rem] leading-[1.02] sm:text-[2.75rem]">
            Welcome back,{" "}
            <span className="text-spark-dark">builder.</span>
          </h1>
          <p className="mt-3 max-w-sm text-[12.5px] leading-relaxed text-ink-muted">
            Sign in to manage the Nano Spark laboratory universe, live quizzes
            and the learning campus.
          </p>

          {!hydrated ? (
            <div className="mt-8 flex min-h-[290px] flex-col items-center justify-center gap-3 rounded-3xl border border-ink/[0.08] bg-white shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)]">
              <Loader2 className="h-5 w-5 animate-spin text-spark-dark" />
              <p className="text-[11px] text-ink-muted">Loading your session…</p>
            </div>
          ) : profile ? (
            <div className="mt-8 rounded-3xl border border-ink/[0.08] bg-white p-6 shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)] sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink font-display text-lg font-bold text-spark-yellow">
                  {profile.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
                    Signed in
                  </p>
                  <p className="truncate font-display text-lg font-semibold">
                    {profile.name}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">{profile.email}</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl bg-warm/70 p-4">
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-muted">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {profile.provider === "demo"
                    ? "Local demo session active — activity is stored in this browser."
                    : "Secure session active. Your admin workspace is ready."}
                </p>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/dashboard" className={buttonClass("dark")}>
                  Continue to dashboard <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className={buttonClass("outline", "sm")}
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-ink/[0.08] bg-white p-5 shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)] sm:p-7">
              <form onSubmit={submit} className="space-y-3.5">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                    <Mail className="h-3 w-3" /> Admin email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    autoComplete="email"
                    placeholder="you@nanospark.dev"
                    className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                    <Lock className="h-3 w-3" /> Password
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      minLength={6}
                      autoComplete="current-password"
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 pr-11 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white"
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

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[10.5px] text-ink-muted">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                      className="h-3.5 w-3.5 rounded border-ink/20 accent-[#F7B500]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={forgotPassword}
                    className="text-[10.5px] font-semibold text-spark-dark transition-colors hover:text-ink"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700">
                    {error}
                  </p>
                )}
                {message && (
                  <p className="rounded-xl border border-spark-yellow/40 bg-spark-yellow/10 px-3 py-2.5 text-[11px] text-ink">
                    {message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pending}
                  className={buttonClass("primary", "md", "w-full")}
                >
                  {pending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  Sign in to admin
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="my-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-ink/10" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted/50">
                  or
                </span>
                <span className="h-px flex-1 bg-ink/10" />
              </div>

              <button
                type="button"
                onClick={google}
                disabled={pending}
                className={buttonClass("outline", "md", "w-full")}
              >
                <GoogleMark />
                Continue with Google
              </button>

              {!cloudEnabled && (
                <div className="mt-4 rounded-2xl border border-dashed border-spark-dark/30 bg-spark-yellow/5 p-3.5">
                  <p className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-spark-dark">
                    <Sparkles className="h-3 w-3" /> Demo access
                  </p>
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-muted">
                    Cloud credentials are not configured. Use the demo
                    administrator account to preview the console.
                  </p>
                  <button
                    type="button"
                    onClick={fillDemo}
                    className="mt-2 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-ink transition-colors hover:text-spark-dark"
                  >
                    Fill demo credentials <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-ink-muted/70">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                {cloudEnabled
                  ? "Authentication is handled securely by Supabase. Passwords are never stored by Nano Spark."
                  : "This preview uses a local demo session. Add Supabase keys to enable production admin accounts."}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-ink-muted/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
            <span>Protected by Nano Spark</span>
          </div>
        </div>
      </div>

      <footer className="relative z-10 flex flex-col gap-2 border-t border-ink/[0.06] px-6 py-4 text-[9.5px] text-ink-muted/60 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
        <span>© {new Date().getFullYear()} Nano Spark. All rights reserved.</span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          Technology · Innovations · Solutions
        </span>
      </footer>
    </div>
  );
}
