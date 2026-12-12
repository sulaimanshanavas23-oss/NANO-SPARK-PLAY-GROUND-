"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { buttonClass } from "@/components/shared/button";
import { assets } from "@/src/lib/assets";

type SessionState = "checking" | "guest" | "authed";

type ForgotResult = {
  delivery: "email" | "unconfigured";
  storage: "remote" | "file" | "unavailable";
  devResetUrl?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AdminLoginForm() {
  const router = useRouter();

  const [session, setSession] = useState<SessionState>("checking");
  const [sessionEmail, setSessionEmail] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotResult, setForgotResult] = useState<ForgotResult | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { authenticated?: boolean; email?: string }) => {
        if (!active) return;
        if (data.authenticated && data.email) {
          setSessionEmail(data.email);
          setSession("authed");
        } else {
          setSession("guest");
        }
      })
      .catch(() => {
        if (active) setSession("guest");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => {
      router.push("/playground");
      router.refresh();
    }, 850);
    return () => window.clearTimeout(timer);
  }, [success, router]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Enter a valid admin email address.");
      return;
    }
    if (!password) {
      setError("Enter your admin password.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          remember,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Invalid email or password.");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Could not reach the authentication service. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setForgotError(null);
    setForgotResult(null);

    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setForgotError("Enter a valid admin email address.");
      return;
    }

    setForgotBusy(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        delivery?: "email" | "unconfigured";
        storage?: "remote" | "file" | "unavailable";
        devResetUrl?: string;
      };
      if (!response.ok) {
        setForgotError(data.error ?? "Could not start a password reset.");
        return;
      }
      setForgotResult({
        delivery: data.delivery ?? "unconfigured",
        storage: data.storage ?? "unavailable",
        devResetUrl: data.devResetUrl,
      });
    } catch {
      setForgotError("Could not reach the authentication service. Try again.");
    } finally {
      setForgotBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setSession("guest");
    setSessionEmail("");
    router.refresh();
  }

  function openForgot() {
    setForgotEmail(email);
    setForgotError(null);
    setForgotResult(null);
    setForgotOpen(true);
    setError(null);
  }

  const busy = pending || success;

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
            Nano Spark Playground
          </p>

          <h1 className="mt-5 text-balance text-[2.25rem] leading-[1.02] sm:text-[2.75rem]">
            Welcome <span className="text-spark-dark">Back</span>
          </h1>
          <p className="mt-3 max-w-sm text-[12.5px] leading-relaxed text-ink-muted">
            Sign in to access your engineering playground.
          </p>

          {session === "checking" ? (
            <div className="mt-8 flex min-h-[290px] flex-col items-center justify-center gap-3 rounded-3xl border border-ink/[0.08] bg-white shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)]">
              <Loader2 className="h-5 w-5 animate-spin text-spark-dark" />
              <p className="text-[11px] text-ink-muted">Checking your session…</p>
            </div>
          ) : session === "authed" ? (
            <div className="mt-8 rounded-3xl border border-ink/[0.08] bg-white p-6 shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)] sm:p-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> Authorized
              </span>
              <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
                Signed in as
              </p>
              <p className="mt-1 break-all font-display text-[15px] font-semibold">
                {sessionEmail}
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/playground" className={buttonClass("primary", "md", "w-full")}>
                  Enter Playground <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className={buttonClass("outline", "sm", "w-full")}
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-ink/[0.08] bg-white p-5 shadow-[0_24px_70px_-55px_rgba(17,17,17,0.5)] sm:p-7">
              {forgotOpen ? (
                <div>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-muted transition-colors hover:text-ink"
                  >
                    <ArrowLeft className="h-3 w-3" /> Back to sign in
                  </button>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-spark-yellow/15 text-spark-dark">
                      <KeyRound className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-display text-[15px] font-semibold">
                        Reset your password
                      </p>
                      <p className="text-[10px] text-ink-muted">
                        A single-use link valid for 15 minutes.
                      </p>
                    </div>
                  </div>

                  {forgotResult ? (
                    <div className="mt-4 space-y-3" aria-live="polite">
                      <p className="flex items-start gap-2 rounded-xl border border-spark-yellow/40 bg-spark-yellow/10 px-3 py-2.5 text-[11px] leading-relaxed text-ink">
                        <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-spark-dark" />
                        <span>
                          {forgotResult.delivery === "email"
                            ? "If this email belongs to the Nano Spark administrator, a reset link has been sent."
                            : "If this email belongs to the administrator, a reset link was created — but email delivery is not configured on this deployment."}
                        </span>
                      </p>
                      {forgotResult.delivery === "unconfigured" && (
                        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber-800">
                          The site owner must configure RESEND_API_KEY and
                          PASSWORD_RESET_FROM for reset emails.
                        </p>
                      )}
                      {forgotResult.storage === "unavailable" && (
                        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-amber-800">
                          Persistent reset storage is not configured. Add the
                          Upstash/Vercel KV environment variables to enable
                          password resets in production.
                        </p>
                      )}
                      {forgotResult.devResetUrl && (
                        <Link
                          href={forgotResult.devResetUrl.replace(/^https?:\/\/[^/]+/, "")}
                          className="flex w-full items-center justify-between rounded-xl border border-spark-yellow/50 bg-white px-3 py-2.5 text-[10.5px] font-semibold text-ink transition-colors hover:bg-spark-yellow/10"
                        >
                          Open local reset link
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setForgotResult(null)}
                        className="text-[10.5px] font-semibold text-spark-dark transition-colors hover:text-ink"
                      >
                        Send another request
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={requestReset} className="mt-4 space-y-3">
                      <label className="block">
                        <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                          <Mail className="h-3 w-3" /> Admin email
                        </span>
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(event) => setForgotEmail(event.target.value)}
                          required
                          autoComplete="email"
                          placeholder="Enter your admin email"
                          className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white"
                        />
                      </label>

                      {forgotError && (
                        <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          {forgotError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={forgotBusy}
                        className={buttonClass("primary", "md", "w-full")}
                      >
                        {forgotBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <KeyRound className="h-4 w-4" />
                        )}
                        Send reset link
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <form onSubmit={signIn} className="space-y-3.5">
                    <label className="block">
                      <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted/70">
                        <Mail className="h-3 w-3" /> Admin Email
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        autoComplete="email"
                        placeholder="Enter your admin email"
                        disabled={busy}
                        className="w-full rounded-xl border border-ink/10 bg-warm/40 px-3.5 py-3 text-[12.5px] outline-none transition-colors placeholder:text-ink-muted/40 focus:border-spark-dark focus:bg-white disabled:opacity-60"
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
                          autoComplete="current-password"
                          placeholder="Enter your password"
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

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-[10.5px] text-ink-muted">
                        <input
                          type="checkbox"
                          checked={remember}
                          onChange={(event) => setRemember(event.target.checked)}
                          disabled={busy}
                          className="h-3.5 w-3.5 rounded border-ink/20 accent-[#F7B500]"
                        />
                        Remember me
                      </label>
                      <button
                        type="button"
                        onClick={openForgot}
                        className="text-[10.5px] font-semibold text-spark-dark transition-colors hover:text-ink"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700"
                      >
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {error}
                      </p>
                    )}

                    {success && (
                      <p
                        role="status"
                        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[11px] text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Authenticated. Opening the playground…
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={busy}
                      className={buttonClass("primary", "md", "w-full")}
                    >
                      {pending || success ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                      {success ? "Entering Playground" : "Enter Playground"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>

                  <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-ink-muted/70">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    Authorized access only · Nano Spark Admin. Sessions are
                    protected with secure, HTTP-only cookies.
                  </p>
                </>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[9.5px] text-ink-muted/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
            <span>Authorized access only</span>
          </div>
        </div>
      </div>

      <footer className="relative z-10 flex flex-col gap-2 border-t border-ink/[0.06] px-6 py-4 text-[9.5px] text-ink-muted/60 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
        <span>© {new Date().getFullYear()} Nano Spark. All rights reserved.</span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          Authorized access only · Nano Spark Admin
        </span>
      </footer>
    </div>
  );
}
