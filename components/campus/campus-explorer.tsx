"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  Expand,
  Minus,
  Moon,
  MousePointerClick,
  PackageOpen,
  Plus,
  RotateCcw,
  Rotate3D,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { labs } from "@/src/lib/labs";
import { assets } from "@/src/lib/assets";
import { LabGlyph } from "@/components/shared/icons";
import { LabModelViewer } from "@/components/laboratories/lab-model-viewer";
import { useWebGLAvailable } from "@/components/shared/webgl";
import {
  Button,
  ButtonLink,
  CopyButton,
  ShareButton,
} from "@/components/shared/action-button";
import { cn } from "@/src/lib/utils";

const CampusCanvas = dynamic(() => import("@/components/campus/campus-canvas"), {
  ssr: false,
});

function SceneLoading({ height }: { height: string }) {
  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-[28px] border border-ink/10 bg-[#f3f3ee]",
        height,
      )}
    >
      <div className="relative flex flex-col items-center gap-4">
        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-spark-yellow shadow-card">
          <Sparkles className="h-6 w-6 animate-pulse" />
          <span className="absolute inset-0 -z-10 animate-ping rounded-2xl bg-spark-yellow/30" />
        </span>
        <p className="font-display text-sm font-semibold">Booting the 3D campus…</p>
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-muted/70">
          Interactive 3D campus
        </p>
      </div>
    </div>
  );
}

export function CampusFallback({ height }: { height: string }) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-[28px] border border-ink/10 bg-[#f3f3ee]",
        height,
      )}
    >
      <Image
        src={assets.images.labsCampus}
        alt="The Twenty-two Nano Spark interactive learning labs arranged on illuminated campus platforms"
        fill
        sizes="(max-width: 1024px) 100vw, 1400px"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-spark-yellow" />
          Static campus preview · WebGL unavailable
        </p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {labs.map((lab) => (
            <Link
              key={lab.id}
              href={`/playground?lab=${lab.id}`}
              className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur transition-colors hover:border-spark-yellow/60 hover:bg-white/20"
            >
              {lab.number} · {lab.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CampusExplorer({
  height = "h-[540px] sm:h-[620px] lg:h-[700px]",
  defaultExploded = false,
  showInstructions = true,
}: {
  height?: string;
  defaultExploded?: boolean;
  showInstructions?: boolean;
}) {
  const webgl = useWebGLAvailable();
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [exploded, setExploded] = useState(defaultExploded);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(0.55);
  const [zoom, setZoom] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/`);
  }, []);

  const selectedLab = useMemo(
    () => labs.find((lab) => lab.id === selectedId) ?? null,
    [selectedId],
  );

  function handleSelect(id: string | null) {
    setSelectedId(id);
    setViewerOpen(false);
  }

  function reset() {
    setSelectedId(null);
    setViewerOpen(false);
    setExploded(false);
    setAutoRotate(true);
    setRotationSpeed(0.55);
    setZoom(0);
    setResetSignal((value) => value + 1);
  }

  async function enterFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await stageRef.current?.requestFullscreen();
      }
    } catch {
      /* Fullscreen is a progressive enhancement. */
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        ref={stageRef}
        className={cn(
          "campus-stage group relative w-full overflow-hidden rounded-[28px] border border-ink/10 bg-[#f3f3ee] shadow-[0_30px_90px_-50px_rgba(17,17,17,0.5)]",
          height,
        )}
      >
        {webgl === null && <SceneLoading height={height} />}
        {webgl === false && <CampusFallback height={height} />}
        {webgl === true && (
          <CampusCanvas
            selectedId={selectedId}
            onSelect={handleSelect}
            onReset={reset}
            exploded={exploded}
            autoRotate={autoRotate && rotationSpeed > 0}
            rotationSpeed={rotationSpeed}
            zoom={zoom}
            resetSignal={resetSignal}
            reduceMotion={reduceMotion}
            modelSpeed={0.45 + rotationSpeed * 1.2}
            theme={theme}
          />
        )}

        {webgl !== false && (
          <>
            <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink shadow-sm backdrop-blur">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                3D Campus
              </span>
              <span className="hidden rounded-full border border-ink/10 bg-white/85 px-3 py-1.5 text-[10px] font-medium text-ink-muted shadow-sm backdrop-blur sm:inline-flex">
                {exploded ? "Exploded view" : "Assembled"}
              </span>
            </div>

            <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
              <button
                onClick={() =>
                  setTheme((value) => (value === "day" ? "night" : "day"))
                }
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition-colors",
                  theme === "night"
                    ? "border-spark-yellow/40 bg-ink/85 text-spark-yellow"
                    : "border-ink/10 bg-white/85 text-ink-muted hover:text-ink",
                )}
                aria-label={
                  theme === "day"
                    ? "Switch to night lighting"
                    : "Switch to day lighting"
                }
                aria-pressed={theme === "night"}
                title={
                  theme === "day"
                    ? "Night mode lighting"
                    : "Day mode lighting"
                }
              >
                {theme === "day" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={enterFullscreen}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-white/85 text-ink-muted shadow-sm backdrop-blur transition-colors hover:text-ink"
                aria-label="Toggle fullscreen campus"
                title="Fullscreen"
              >
                <Expand className="h-4 w-4" />
              </button>
            </div>

            <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-ink/90 p-1.5 text-white shadow-2xl backdrop-blur-md">
              <button
                onClick={() => setExploded((value) => !value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium transition-colors",
                  exploded
                    ? "bg-spark-yellow text-ink"
                    : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
                aria-pressed={exploded}
                title={exploded ? "Assemble labs" : "Explode labs"}
              >
                {exploded ? (
                  <PackageOpen className="h-3.5 w-3.5" />
                ) : (
                  <Boxes className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {exploded ? "Assemble" : "Explode"}
                </span>
              </button>
              <span className="h-4 w-px bg-white/15" />
              <button
                onClick={reset}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Recenter view"
                title="Recenter view"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => {
                  const next = !autoRotate;
                  setAutoRotate(next);
                  if (next && rotationSpeed <= 0) setRotationSpeed(0.55);
                }}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                  autoRotate
                    ? "bg-spark-yellow/20 text-spark-yellow"
                    : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
                aria-label="Toggle auto-rotate"
                aria-pressed={autoRotate}
                title="Auto-rotate"
              >
                <Rotate3D className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center gap-2 pl-1 pr-1.5">
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={0.05}
                  value={rotationSpeed}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setRotationSpeed(value);
                    setAutoRotate(value > 0);
                  }}
                  aria-label="Campus and model rotation speed"
                  title="Campus & 3D model rotation speed"
                  className="lab-rotate-slider w-14 sm:w-24"
                />
                <span className="w-7 text-right text-[10px] font-medium tabular-nums text-white/55">
                  {rotationSpeed.toFixed(2)}
                </span>
              </div>
              <span className="h-4 w-px bg-white/15" />
              <button
                onClick={() => setZoom((value) => Math.max(0, value - 1))}
                disabled={zoom === 0}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                aria-label="Zoom out"
                title="Zoom out"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setZoom((value) => Math.min(4, value + 1))}
                disabled={zoom === 4}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
                aria-label="Zoom in"
                title="Zoom in"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {showInstructions && !selectedLab && (
              <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-2 rounded-full border border-ink/10 bg-white/85 px-3 py-1.5 text-[10px] text-ink-muted shadow-sm backdrop-blur lg:flex">
                <MousePointerClick className="h-3.5 w-3.5" />
                Drag to rotate · Scroll to zoom · Click a lab
              </div>
            )}
          </>
        )}

        <AnimatePresence>
          {selectedLab && (
            <motion.aside
              key={selectedLab.id}
              initial={{ x: "100%", opacity: 0.4 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.4 }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="absolute inset-y-0 right-0 z-40 flex w-[min(88vw,380px)] flex-col border-l border-ink/10 bg-white/95 shadow-[-24px_0_70px_-32px_rgba(17,17,17,0.45)] backdrop-blur-xl"
              aria-label={`${selectedLab.name} lab details`}
            >
              <div className="flex items-start justify-between gap-3 border-b border-ink/[0.07] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-ink shadow-sm"
                    style={{ backgroundColor: selectedLab.accent }}
                  >
                    <LabGlyph icon={selectedLab.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ink-muted/60">
                      Lab {selectedLab.number}
                    </p>
                    <h3 className="truncate font-display text-lg font-bold">
                      {selectedLab.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelect(null)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-warm hover:text-ink"
                  aria-label="Close lab panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-warm px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    {selectedLab.type === "embed" ? "Embedded app" : "Native lab"}
                  </span>
                  {selectedLab.has3D && (
                    <span className="rounded-full bg-spark-yellow/20 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-spark-dark">
                      3D station
                    </span>
                  )}
                </div>

                <p className="mt-3 text-[12px] font-semibold leading-relaxed text-ink">
                  {selectedLab.tagline}
                </p>
                <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
                  {selectedLab.longDescription}
                </p>

                <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
                  What you will learn
                </p>
                <ul className="mt-2 space-y-1.5">
                  {selectedLab.skills.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-muted"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-spark-dark" />
                      {skill}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 grid gap-2">
                  {selectedLab.has3D && (
                    <Button
                      type="button"
                      variant="dark"
                      size="md"
                      fullWidth
                      icon={<Rotate3D className="h-4 w-4" />}
                      onClick={() => setViewerOpen(true)}
                      className="rounded-xl"
                    >
                      Explore in 3D
                    </Button>
                  )}
                  <ButtonLink
                    href={`/playground?lab=${selectedLab.id}`}
                    variant="secondary"
                    size="md"
                    fullWidth
                    arrow
                    className="rounded-xl"
                  >
                    Open in playground
                  </ButtonLink>
                  <ButtonLink
                    href={`/playground?lab=${selectedLab.id}&embed=1`}
                    variant="primary"
                    size="md"
                    fullWidth
                    icon={<ArrowUpRight className="h-3.5 w-3.5" />}
                    className="rounded-xl"
                  >
                    Enter lab
                  </ButtonLink>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {selectedLab && (
        <LabModelViewer
          lab={selectedLab}
          open={viewerOpen}
          onClose={() => {
            setViewerOpen(false);
            setSelectedId(null);
          }}
        />
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-muted">
        <p className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-spark-dark" />
          Three.js campus - day &amp; night lighting, assembled and exploded
          states
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {shareUrl && (
            <>
              <CopyButton
                value={shareUrl}
                label="Copy link"
                copiedLabel="Copied"
                tooltip="Copy campus link"
                variant="ghost"
                size="sm"
              />
              <ShareButton
                url={shareUrl}
                title="Nano Spark Playground · 3D Campus"
                text="Explore the interactive 3D engineering campus."
                label="Share"
                tooltip="Share the 3D campus"
                variant="ghost"
                size="sm"
              />
            </>
          )}
          <ButtonLink
            href="/explore"
            variant="ghost"
            size="sm"
            arrow
            className="px-2.5 text-ink"
          >
            Explore all labs
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}




