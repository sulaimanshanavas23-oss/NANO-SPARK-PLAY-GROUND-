"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  ChevronLeft,
  ExternalLink,
  Loader2,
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
import { assets } from "@/src/lib/assets";
import { cn } from "@/src/lib/utils";

const FRAME_BLOCKED = new Set(["system-design-lab", "protocol-explorer"]);

function isFrameBlocked(lab: Lab) {
  return FRAME_BLOCKED.has(lab.id);
}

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
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
      <div className="lg:sticky lg:top-24">
        <div className="mx-auto aspect-[4/3] w-full max-w-[520px]">
          <Lab3DPreview
            lab={lab}
            onExpand={onOpen3D}
            className="h-full w-full"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpen3D}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-spark-dark"
          >
            <Boxes className="h-3.5 w-3.5" /> Full 3D explorer
          </button>
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2.5 text-[11px] font-semibold text-ink-muted transition-colors hover:border-spark-dark/40 hover:text-ink"
          >
            <Play className="h-3 w-3 fill-current" /> Launch lab
          </button>
        </div>
      </div>

      <div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
          <LabGlyph icon={lab.icon} className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-display text-xl font-semibold">{lab.name}</h3>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-spark-dark">
          {lab.tagline}
        </p>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
          {lab.longDescription}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {lab.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-ink/[0.08] bg-warm px-2.5 py-1 text-[10px] text-ink-muted"
            >
              {skill}
            </span>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-ink/[0.07] bg-warm/60 p-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted/60">
              Mode
            </p>
            <p className="mt-1 text-[12px] font-semibold text-ink">
              {isFrameBlocked(lab) ? "Secure new tab" : "In-site iframe"}
            </p>
          </div>
          <div className="rounded-2xl border border-ink/[0.07] bg-warm/60 p-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted/60">
              Skills
            </p>
            <p className="mt-1 text-[12px] font-semibold text-ink">
              {lab.skills.length} mapped
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LabStage({
  lab,
  frameKey,
  onReload,
  onFullscreen,
  onExternal,
}: {
  lab: Lab;
  frameKey: number;
  onReload: () => void;
  onFullscreen: () => void;
  onExternal: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const blocked = isFrameBlocked(lab);

  useEffect(() => {
    setLoading(true);
  }, [frameKey, lab.id]);

  async function fullscreen() {
    try {
      await frameRef.current?.requestFullscreen();
    } catch {
      onFullscreen();
    }
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-ink/[0.08] bg-white shadow-[0_20px_60px_-45px_rgba(17,17,17,0.35)]">
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 px-3 py-2.5 sm:px-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink text-spark-yellow">
          <LabGlyph icon={lab.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-ink-muted/60">
            Live lab · {lab.number}
          </p>
          <p className="truncate font-display text-[13px] font-semibold leading-tight">
            {lab.name}
          </p>
        </div>
        <button
          type="button"
          onClick={onReload}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          aria-label="Reload lab"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={fullscreen}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          aria-label="Fullscreen lab"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onExternal}
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-2 text-[10px] font-semibold text-ink-muted transition-colors hover:border-spark-dark/40 hover:text-ink"
        >
          <ExternalLink className="h-3 w-3" /> New tab
        </button>
      </div>

      {blocked ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 bg-warm/60 p-6 text-center sm:min-h-[520px]">
          <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-ink text-spark-yellow shadow-card">
            <LabGlyph icon={lab.icon} className="h-7 w-7" />
          </span>
          <div className="max-w-md">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-spark-dark">
              Secure lab launch
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold">
              {lab.name}
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
              This lab&apos;s host blocks embedding for security, so it opens in a
              new tab without an error. The full 3D preview above stays
              interactive inside the playground.
            </p>
          </div>
          <button
            type="button"
            onClick={onExternal}
            className="inline-flex items-center gap-2 rounded-full bg-spark-yellow px-6 py-3 text-[12px] font-bold text-ink shadow-[0_14px_30px_-14px_rgba(247,181,0,0.9)] transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Open {lab.shortName}
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <div className="relative mt-2 h-32 w-full max-w-md overflow-hidden rounded-2xl border border-ink/[0.08]">
            <Image
              src={assets.images.labsCampus}
              alt={`${lab.name} campus station`}
              fill
              sizes="420px"
              className="object-cover opacity-70"
            />
          </div>
        </div>
      ) : (
        <div
          ref={frameRef}
          className="relative min-h-[480px] bg-white sm:min-h-[620px]"
        >
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white">
              <Loader2 className="h-6 w-6 animate-spin text-spark-dark" />
              <p className="text-[11px] text-ink-muted">
                Loading {lab.name}…
              </p>
            </div>
          )}
          <LabEmbed key={frameKey} url={lab.url} name={lab.name} />
        </div>
      )}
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

  const openExternal = useCallback(() => {
    if (!selected.url) return;
    window.open(selected.url, "_blank", "noopener,noreferrer");
  }, [selected.url]);

  const launchLab = useCallback(() => {
    if (isFrameBlocked(selected)) {
      openExternal();
      return;
    }
    setEntered(true);
  }, [selected, openExternal]);

  async function fullscreen() {
    try {
      await frameRef.current?.requestFullscreen();
    } catch {
      /* progressive enhancement */
    }
  }

  const completed = Object.keys(progress).length;

  return (
    <div className="container-wide">
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-ink/[0.08] bg-white p-3 shadow-[0_20px_60px_-45px_rgba(17,17,17,0.4)]">
            <div className="flex items-center justify-between px-2 pb-2 pt-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
                Laboratories
              </p>
              <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-emerald-700">
                {labs.length} live
              </span>
            </div>
            <nav className="grid grid-cols-1 gap-1">
              {labs.map((lab) => {
                const active = lab.id === selected.id;
                return (
                  <div key={lab.id}>
                    <button
                      onClick={() => selectLab(lab.id)}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors",
                        active
                          ? "bg-ink text-white"
                          : "text-ink-muted hover:bg-warm hover:text-ink",
                      )}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={active}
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

                    {active && (
                      <div className="mx-1 mb-1.5 mt-1 rounded-2xl border border-ink/[0.07] bg-warm/70 p-3">
                        <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-spark-dark">
                          <Sparkles className="h-3 w-3" /> Extended options
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {lab.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-white px-2 py-0.5 text-[9px] text-ink-muted"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewerOpen(true)}
                            className="rounded-lg bg-ink px-2 py-1.5 text-[9.5px] font-semibold text-white transition-colors hover:bg-spark-dark"
                          >
                            3D view
                          </button>
                          <button
                            type="button"
                            onClick={launchLab}
                            className="rounded-lg bg-spark-yellow px-2 py-1.5 text-[9.5px] font-semibold text-ink transition-colors hover:bg-spark-gold"
                          >
                            {isFrameBlocked(lab) ? "New tab" : "Launch"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="mt-3 rounded-2xl bg-warm/80 p-3.5">
              <p className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted/70">
                Session progress
                <span className="text-ink">
                  {completed}/{labs.length}
                </span>
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                <div
                  className="h-full rounded-full bg-spark-yellow transition-all duration-500"
                  style={{
                    width: `${(completed / labs.length) * 100}%`,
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

        <div className="min-w-0 space-y-4">
          <div className="rounded-3xl border border-ink/[0.08] bg-white p-4 shadow-[0_20px_60px_-45px_rgba(17,17,17,0.35)] sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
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
                  <h2 className="truncate font-display text-2xl font-semibold sm:text-[2rem]">
                    {selected.name}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Lab live
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1.5 text-[9px] font-semibold text-ink-muted">
                  <Sparkles className="h-3 w-3 text-spark-dark" />
                  {progress[selected.id]?.percent ?? 0}% explored
                </span>
              </div>
            </div>

            <div className="mt-5">
              <LabShowcase
                lab={selected}
                onOpen3D={() => setViewerOpen(true)}
                onEnter={launchLab}
              />
            </div>
          </div>

          <LabStage
            lab={selected}
            frameKey={frameKey}
            onReload={reload}
            onFullscreen={() => setEntered(true)}
            onExternal={openExternal}
          />

          <section className="rounded-3xl border border-ink/[0.08] bg-white p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-spark-dark">
                  Laboratory index
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold">
                  All {labs.length} labs in this workspace
                </h3>
              </div>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink transition-colors hover:text-spark-dark"
              >
                Campus view <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
              {labs.map((lab) => (
                <button
                  key={lab.id}
                  onClick={() => selectLab(lab.id)}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-colors",
                    lab.id === selected.id
                      ? "border-spark-dark/40 bg-spark-yellow/10"
                      : "border-ink/[0.07] bg-white hover:border-spark-dark/40 hover:bg-warm/60",
                  )}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-spark-yellow">
                    <LabGlyph icon={lab.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-muted/50">
                      Lab {lab.number}
                    </span>
                    <span className="block truncate text-[11px] font-semibold">
                      {lab.name}
                    </span>
                  </span>
                  <Play className="ml-auto h-3 w-3 shrink-0 fill-current text-ink-muted/30 group-hover:text-spark-dark" />
                </button>
              ))}
            </div>
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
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

      <LabModelViewer
        lab={selected}
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />

      {entered && selected.url && !isFrameBlocked(selected) && (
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
              onClick={openExternal}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              aria-label="Open lab in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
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
