"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  Loader2,
  MonitorPlay,
  Play,
  WifiOff,
} from "lucide-react";

type LoadState = "loading" | "ready" | "blocked";

export function LabEmbed({
  url,
  name,
  description,
}: {
  url: string;
  name: string;
  description?: string;
}) {
  const [state, setState] = useState<LoadState>("loading");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setState("loading");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState((current) => (current === "loading" ? "blocked" : current));
    }, 8000);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [url]);

  function handleLoad() {
    if (timer.current) window.clearTimeout(timer.current);
    setState("ready");
  }

  return (
    <div className="flex h-[85vh] min-h-[480px] w-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_20px_60px_-45px_rgba(17,17,17,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/[0.07] bg-white px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-spark-yellow">
            <MonitorPlay className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-muted/60">
              Live embed
            </p>
            <p className="truncate font-display text-sm font-semibold">{name}</p>
          </div>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/10 px-3 py-2 text-[10px] font-semibold text-ink transition-colors hover:border-spark-dark/40 hover:bg-warm"
        >
          Open in new tab <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="relative min-h-0 flex-1 bg-[#f6f6f2]">
        {state !== "blocked" && (
          <iframe
            src={url}
            title={`${name} interactive lab`}
            className="h-full w-full border-0 bg-white"
            loading="lazy"
            allow="fullscreen; clipboard-write; accelerometer; gyroscope; autoplay"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-downloads"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={handleLoad}
          />
        )}

        {state === "loading" && (
          <div className="absolute inset-0 flex flex-col gap-4 bg-[#f6f6f2] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
                <Loader2 className="h-5 w-5 animate-spin" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold">
                  Connecting to {name}…
                </p>
                <p className="text-[10.5px] text-ink-muted">
                  Some labs take a few seconds to start.
                </p>
              </div>
            </div>
            <div className="flex-1 animate-pulse rounded-2xl border border-ink/[0.06] bg-gradient-to-br from-white via-warm/60 to-white" />
          </div>
        )}

        {state === "blocked" && (
          <div className="flex h-full items-center justify-center p-5 sm:p-8">
            <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 text-center shadow-card">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-spark-yellow/20 text-spark-dark">
                <WifiOff className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold">{name}</h3>
              <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
                {description ??
                  "This lab works best in its own browser tab. Some sites block being embedded inside another page."}
              </p>
              <a
                href={url}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-[12px] font-bold text-white transition-colors hover:bg-spark-dark"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Launch Lab
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <p className="mt-3 text-[10px] leading-relaxed text-ink-muted/70">
                Tip: if the frame stays blank, the host has blocked embedding —
                the new tab will always work.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
