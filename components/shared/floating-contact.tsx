"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Loader2,
  Send,
  Sparkles,
  X,
} from "lucide-react";

const CONTACT_EMAIL = "nanospark46@gmail.com";
const WHATSAPP = "https://wa.me/918148774546";
const MAX = { name: 100, contact: 200, message: 1000 } as const;

function clean(value: string, max: number) {
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function AssistantAvatar({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
      animate={reduce ? undefined : { y: [0, -2, 0] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <circle cx="32" cy="32" r="32" fill="#FFF8E1" />
      <rect x="24" y="45" width="6" height="13" rx="3" fill="#2563EB" />
      <rect x="34" y="45" width="6" height="13" rx="3" fill="#2563EB" />
      <rect x="22.5" y="56" width="9" height="4" rx="2" fill="#1E3A8A" />
      <rect x="32.5" y="56" width="9" height="4" rx="2" fill="#1E3A8A" />
      <rect x="21" y="30" width="22" height="19" rx="8" fill="#F7B500" />
      <motion.g
        style={{ transformOrigin: "42px 34px" }}
        animate={reduce ? undefined : { rotate: [0, 26, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="39" y="22" width="5.5" height="15" rx="2.75" fill="#F7B500" />
        <circle cx="41.75" cy="21" r="3.2" fill="#F6C99A" />
      </motion.g>
      <rect x="20" y="32" width="5.5" height="14" rx="2.75" fill="#F7B500" />
      <circle cx="22.75" cy="47" r="3" fill="#F6C99A" />
      <circle cx="32" cy="20" r="12" fill="#F6C99A" />
      <path
        d="M20 19c0-7 5.4-11 12-11s12 4 12 11c0-2.6-3-4.4-6.4-4.4-2 0-3 .8-5.6.8s-3.6-.8-5.6-.8C23 14.6 20 16.4 20 19Z"
        fill="#6B3F1D"
      />
      <circle cx="27.5" cy="20" r="1.6" fill="#1F2937" />
      <circle cx="36.5" cy="20" r="1.6" fill="#1F2937" />
      <path
        d="M28 25c1.2 1.3 6.8 1.3 8 0"
        stroke="#9A5B31"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </motion.svg>
  );
}

type Status = "idle" | "sending" | "success";

function EnquiryPanel({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => firstField.current?.focus(), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const intents = [
    "STEM lab setup",
    "Book a workshop",
    "STEM kits",
    "Partnership",
  ];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      name: clean(name, MAX.name),
      contact: clean(contact, MAX.contact),
      message: clean(message, MAX.message),
    };
    if (!payload.name || !payload.message) {
      setError("Add your name and a short message so we can help.");
      return;
    }
    setError(null);
    setStatus("sending");

    const subject = `Enquiry — ${payload.name}`;
    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${CONTACT_EMAIL}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: payload.name,
            contact: payload.contact,
            message: payload.message,
            _subject: subject,
          }),
        },
      );
      if (!response.ok) throw new Error("unavailable");
      setStatus("success");
    } catch {
      const body = [
        `Name: ${payload.name}`,
        `Contact: ${payload.contact || "Not provided"}`,
        "",
        payload.message,
      ].join("\n");
      window.open(
        `${WHATSAPP}?text=${encodeURIComponent(body)}`,
        "_blank",
        "noopener,noreferrer",
      );
      setStatus("idle");
      setError("Opening WhatsApp with your enquiry — just hit send there.");
    }
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, y: 20, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="absolute bottom-full right-0 mb-3 w-[min(360px,calc(100vw-2.5rem))] overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-[0_30px_80px_-30px_rgba(17,17,17,0.5)]"
      role="dialog"
      aria-label="Nano Spark enquiry assistant"
    >
      <div className="relative flex items-center gap-3 bg-ink px-4 py-3.5 text-white">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-spark-yellow bg-white">
          <AssistantAvatar className="h-9 w-9" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold leading-tight">
            Nano Assistant
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Online · replies within a day
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close chat"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto px-4 py-4">
        {status === "success" ? (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-spark-yellow">
              <Check className="h-7 w-7 text-ink" strokeWidth={3} />
            </span>
            <p className="mt-3 font-display text-lg font-semibold">
              Enquiry sent
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
              Thanks! We&apos;ll get back to you within a day.
            </p>
            <button
              type="button"
              onClick={() => {
                setName("");
                setContact("");
                setMessage("");
                setStatus("idle");
              }}
              className="mt-4 rounded-full bg-ink px-5 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-spark-dark"
            >
              Send another
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-spark-yellow/20 text-spark-dark">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <p className="rounded-2xl rounded-tl-sm bg-warm px-3 py-2 text-[12px] leading-relaxed text-ink">
                Hi! I&apos;m the Nano Spark assistant. What can we help you build?
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {intents.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  onClick={() =>
                    setMessage((current) =>
                      current ? current : `I'm interested in ${intent.toLowerCase()}.`,
                    )
                  }
                  className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[10px] font-medium text-ink-muted transition-colors hover:border-spark-dark/40 hover:text-ink"
                >
                  {intent}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-2.5">
              <input
                ref={firstField}
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={MAX.name}
                placeholder="Your name"
                className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-ink/40 focus:border-spark-dark focus:ring-2 focus:ring-spark-yellow/40"
              />
              <input
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                maxLength={MAX.contact}
                placeholder="Email or phone (optional)"
                className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-ink/40 focus:border-spark-dark focus:ring-2 focus:ring-spark-yellow/40"
              />
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                maxLength={MAX.message}
                placeholder="What would you like to explore?"
                className="w-full resize-none rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-[12.5px] leading-relaxed text-ink outline-none transition placeholder:text-ink/40 focus:border-spark-dark focus:ring-2 focus:ring-spark-yellow/40"
              />

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-spark-yellow px-4 py-2.5 text-[12px] font-bold text-ink transition-colors hover:bg-ink hover:text-spark-yellow disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send enquiry <Send className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>

            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex items-center justify-center gap-2 rounded-xl border border-[#25D366]/30 bg-[#25D366]/10 px-4 py-2.5 text-[12px] font-semibold text-[#128C4A] transition-colors hover:bg-[#25D366]/20"
            >
              <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </>
        )}
      </div>
    </motion.div>
  );
}

export function FloatingContact() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function scrollToTop() {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-center gap-2.5 sm:bottom-7 sm:right-7">
      <AnimatePresence>{open && <EnquiryPanel onClose={() => setOpen(false)} />}</AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close enquiry assistant" : "Open enquiry assistant"}
        aria-expanded={open}
        whileHover={reduce ? undefined : { scale: 1.06 }}
        whileTap={reduce ? undefined : { scale: 0.94 }}
        className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-spark-yellow bg-white shadow-[0_12px_30px_-8px_rgba(17,17,17,0.45)]"
      >
        {open ? (
          <X className="h-5 w-5 text-ink" />
        ) : (
          <>
            <AssistantAvatar className="h-full w-full" />
            <span className="absolute bottom-0 right-0 flex h-3.5 w-3.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
          </>
        )}
      </motion.button>

      <motion.a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Nano Spark on WhatsApp"
        whileHover={reduce ? undefined : { scale: 1.06 }}
        whileTap={reduce ? undefined : { scale: 0.94 }}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.7)]"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </motion.a>

      <button
        type="button"
        aria-label="Back to top"
        onClick={scrollToTop}
        className={`flex h-12 w-12 items-center justify-center rounded-full bg-spark-yellow text-ink shadow-lift transition-all duration-300 hover:bg-spark-gold ${
          atTop
            ? "pointer-events-none translate-y-3 opacity-0"
            : "pointer-events-auto translate-y-0 opacity-100"
        }`}
      >
        <ArrowUp className="h-5 w-5" strokeWidth={2.4} />
      </button>
    </div>
  );
}
