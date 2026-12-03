"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  ChevronLeft,
  Maximize2,
  Play,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { labs, getLab, type Lab } from "@/src/lib/labs";
import { LabGlyph } from "@/components/shared/icons";
import { Lab3DPreview } from "@/components/laboratories/lab-3d-preview";
import { LabModelViewer } from "@/components/laboratories/lab-model-viewer";
import { LabEmbed } from "@/src/components/labs/lab-embed";
import { useApp } from "@/src/lib/store/app-provider";
import { cn } from "@/src/lib/utils";

function LabShowcase({
  lab,
  onOpen3D,
  onEnter,
}: {
  lab: Lab;
  onOpen3D: () => void;
  onEnter: () => void;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
        <Lab3DPreview lab={lab} onExpand={onOpen3D} className="min-h-[240px] w-full" />
        <div>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
            <LabGlyph icon={lab.icon} className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold">{lab.name}</h3>
          <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
            {lab.longDescription}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {lab.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-ink/[0.08] bg-warm px-2.5 py-1 text-[10px] text-ink-muted"
              >
                {skill}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpen3D}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-spark-dark"
            >
              <Boxes className="h-3.5 w-3.5" /> Open 3D explorer
            </button>
            <button
              type="button"
              onClick={onEnter}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2.5 text-[11px] font-semibold text-ink-muted transition-colors hover:border-spark-dark/40 hover:text-ink"
            >
              <Play className="h-3 w-3 fill-current" /> Enter lab
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlaygroundWorkspace() {
  const params = useSearchParams();
  const router = useRouter();
  const { recordLabVisit, progress, favorites } = useApp();
  const initial = getLab(params.get("lab") ?? "") ?? labs[0];
  const [selectedId, setSelectedId] = useState(initial.id);
  const [frameKey, setFrameKey] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const visited = useRef<Set<string>>(new Set());

  const selected = useMemo(
    () => getLab(selectedId) ?? labs[0],
    [selectedId],
  );

  useEffect(() => {
    const fromQuery = getLab(params.get("lab") ?? "");
    if (fromQuery && fromQuery.id !== selectedId) {
      setSelectedId(fromQuery.id);
    }
    if (params.get("embed") === "1") {
      setEntered(true);
      setViewerOpen(false);
    }
  }, [params, selectedId]);

  useEffect(() => {
    if (visited.current.has(selected.id)) return;
    visited.current.add(selected.id);
    recordLabVisit(selected.id);
  }, [selected.id, recordLabVisit]);

  useEffect(() => {
    setFrameKey((value) => value + 1);
  }, [selected.id]);

  useEffect(() => {
    if (!entered) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [entered]);

  const selectLab = useCallback(
    (id: string) => {
      setSelectedId(id);
      setEntered(true);
      setViewerOpen(false);
      setFrameKey((value) => value + 1);
      router.replace(`/playground?lab=${id}`, { scroll: false });
    },
    [router],
  );

  const reload = useCallback(() => {
    if (!selected.url) return;
    setFrameKey((value) => value + 1);
  }, [selected.url]);

  async function fullscreen() {
    try {
      await frameRef.current?.requestFullscreen();
    } catch {
      /* progressive enhancement */
    }
  }

  return (
    <div className="container-wide">
      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-ink/[0.08] bg-white p-3 shadow-[0_20px_60px_-45px_rgba(17,17,17,0.4)]">
            <div className="flex items-center justify-between px-2 pb-2 pt-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted/70">
                Lab switcher
              </p>
              <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-emerald-700">
                {labs.length} online
              </span>
            </div>
            <nav className="grid grid-cols-1 gap-1">
              {labs.map((lab) => {
                const active = lab.id === selected.id;
                return (
                  <button
                    key={lab.id}
                    onClick={() => selectLab(lab.id)}
                    className={cn(
                      "group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors",
                      active
                        ? "bg-ink text-white"
                        : "text-ink-muted hover:bg-warm hover:text-ink",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                        active
                          ? "bg-spark-yellow text-ink"
                          : "bg-warm text-ink/70 group-hover:bg-white",
                      )}
                    >
                      <LabGlyph icon={lab.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="text-[9px] font-semibold opacity-50">
                          {lab.number}
                        </span>
                        <span className="truncate text-[12px] font-semibold">
                          {lab.name}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-[9px]",
                          active ? "text-white/45" : "text-ink-muted/60",
                        )}
                      >
                        {lab.tagline}
                      </span>
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-spark-yellow" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-3 rounded-2xl bg-warm/80 p-3.5">
              <p className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted/70">
                Session progress
                <span className="text-ink">
                  {Object.keys(progress).length}/{labs.length}
                </span>
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div
                  className="h-full rounded-full bg-spark-yellow transition-all duration-500"
                  style={{
                    width: `${(Object.keys(progress).length / labs.length) * 100}%`,
                  }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Link
                  href="/dashboard"
                  className="text-[10px] font-semibold text-ink hover:text-spark-dark"
                >
                  Open dashboard
                </Link>
                <span className="text-[9px] text-ink-muted/60">
                  {favorites.labs.length} saved
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/explore#campus"
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-ink/[0.08] bg-white px-4 py-3 text-[11px] font-semibold text-ink-muted transition-colors hover:border-spark-dark/30 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to campus
          </Link>
        </aside>

        <div className="min-w-0">
          <div className="rounded-3xl border border-ink/[0.08] bg-white p-4 shadow-[0_20px_60px_-45px_rgba(17,17,17,0.35)] sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
                  <LabGlyph icon={selected.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-spark-dark">
                      Lab {selected.number}
                    </p>
                    <span className="h-1 w-1 rounded-full bg-ink/20" />
                    <p className="text-[9px] uppercase tracking-[0.14em] text-ink-muted/60">
                      {selected.tagline}
                    </p>
                  </div>
                  <h2 className="truncate font-display text-xl font-semibold sm:text-2xl">
                    {selected.name}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" />
            </div>

            <div className="mt-4">
              <LabShowcase
                lab={selected}
                onOpen3D={() => setViewerOpen(true)}
                onEnter={() => setEntered(true)}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selected.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-ink/[0.08] bg-white px-2.5 py-1 text-[10px] text-ink-muted"
                >
                  {skill}
                </span>
              ))}
              <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-ink-muted">
                <Sparkles className="h-3 w-3 text-spark-dark" />
                {progress[selected.id]?.percent ?? 0}% explored
              </span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink/[0.07] bg-white p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
                What you will learn
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
                {selected.longDescription}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/[0.07] bg-white p-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
                  Keep exploring
                </p>
                <p className="mt-1 font-display text-sm font-semibold">
                  Move to the next protocol, board or robot.
                </p>
              </div>
              <button
                onClick={() => {
                  const index = labs.findIndex((lab) => lab.id === selected.id);
                  const next = labs[(index + 1) % labs.length];
                  selectLab(next.id);
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-spark-yellow text-ink transition-transform hover:translate-x-0.5"
                aria-label="Next lab"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {labs.map((lab) => (
          <button
            key={lab.id}
            onClick={() => selectLab(lab.id)}
            className="group flex items-center gap-3 rounded-2xl border border-ink/[0.07] bg-white p-3 text-left transition-colors hover:border-spark-dark/40 hover:bg-warm/60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warm text-ink/70 group-hover:bg-spark-yellow group-hover:text-ink">
              <LabGlyph icon={lab.icon} className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11.5px] font-semibold">
                {lab.name}
              </span>
              <span className="block truncate text-[9.5px] text-ink-muted">
                {lab.tagline}
              </span>
            </span>
            <Play className="ml-auto h-3 w-3 shrink-0 fill-current text-ink-muted/40 group-hover:text-spark-dark" />
          </button>
        ))}
      </div>

      <LabModelViewer
        lab={selected}
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />

      {entered && selected.url && (
        <div className="fixed inset-0 z-[150] flex flex-col bg-white">
          <div className="flex items-center gap-2 border-b border-ink/10 bg-white px-2 py-2 sm:px-4">
            <button
              type="button"
              onClick={() => setEntered(false)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              aria-label="Back to playground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink text-spark-yellow">
              <LabGlyph icon={selected.icon} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-ink-muted/60">
                Lab {selected.number}
              </p>
              <p className="truncate font-display text-[13px] font-semibold leading-tight">
                {selected.name}
              </p>
            </div>
            <button
              type="button"
              onClick={reload}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              aria-label="Reload lab"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={fullscreen}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              aria-label="Fullscreen lab"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setEntered(false)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              aria-label="Close lab"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-ink/10 bg-white px-2 py-1.5 sm:px-3">
            {labs.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => selectLab(lab.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors",
                  lab.id === selected.id
                    ? "border-ink bg-ink text-white"
                    : "border-ink/10 text-ink-muted hover:border-spark-dark/40 hover:text-ink",
                )}
                aria-current={lab.id === selected.id ? "page" : undefined}
              >
                <span className="opacity-50">{lab.number}</span>
                {lab.shortName}
              </button>
            ))}
          </div>

          <div ref={frameRef} className="relative min-h-0 flex-1 bg-white">
            <LabEmbed key={frameKey} url={selected.url} name={selected.name} />
          </div>
        </div>
      )}
    </div>
  );
}
