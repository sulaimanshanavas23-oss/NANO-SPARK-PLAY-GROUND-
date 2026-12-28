"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Cpu,
  LayoutGrid,
  Loader2,
  Maximize2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  labs,
  getLab,
  type Lab,
  type LabCategory,
} from "@/src/lib/labs";
import { LabGlyph } from "@/components/shared/icons";
import { LabEmbed } from "@/src/components/labs/lab-embed";
import { useApp } from "@/src/lib/store/app-provider";
import { cn } from "@/src/lib/utils";

// These deployments block iframe embedding with X-Frame-Options, so their
// pages are served through a same-origin proxy that strips the blocking meta.
const PROXIED_LABS = new Set([
  "system-design-lab",
  "protocol-explorer",
  "test-3d-lab",
  "engx3d-lab",
  "well-kept-secrets-lab",
  "well-structured-queries-lab",
]);

type LabCategoryFilter = "all" | LabCategory;

const CATEGORY_TABS: {
  id: LabCategoryFilter;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "all", label: "All Labs", icon: LayoutGrid },
  { id: "hardware", label: "Hardware Labs", icon: Cpu },
  { id: "software", label: "Software Labs", icon: Code2 },
];

function labEmbedUrl(lab: Lab) {
  if (!lab.url) return lab.url;
  if (PROXIED_LABS.has(lab.id)) {
    return `/api/lab-proxy?url=${encodeURIComponent(lab.url)}`;
  }
  return lab.url;
}

function LabStage({
  active,
  mounted,
  tokens,
  loaded,
  onLoaded,
  onReload,
}: {
  active: Lab;
  mounted: Lab[];
  tokens: Record<string, number>;
  loaded: Record<string, boolean>;
  onLoaded: (id: string) => void;
  onReload: () => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);

  async function fullscreen() {
    const target =
      frameRef.current?.querySelector<HTMLIFrameElement>(
        '[data-active="true"] iframe',
      ) ?? frameRef.current;
    try {
      await target?.requestFullscreen();
    } catch {
      /* fullscreen may be blocked by the browser */
    }
  }

  return (
    <div
      id="live-lab"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-ink/[0.08] bg-white shadow-[0_20px_60px_-45px_rgba(17,17,17,0.35)]"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-ink/10 px-3 py-2.5 sm:px-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink text-spark-yellow">
          <LabGlyph icon={active.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-ink-muted/60">
            Live lab · {active.number}
          </p>
          <p className="truncate font-display text-[13px] font-semibold leading-tight">
            {active.name}
          </p>
        </div>
        <button
          type="button"
          onClick={onReload}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          aria-label="Reload lab"
          title="Reload lab"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={fullscreen}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          aria-label="Fullscreen lab"
          title="Fullscreen lab"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div
        ref={frameRef}
        className="relative h-[62vh] min-h-[420px] w-full bg-white sm:h-[66vh] sm:min-h-[520px] lg:h-[72vh] lg:min-h-[600px] xl:h-[78vh]"
      >
        {mounted.map((lab) => {
          const isActive = lab.id === active.id;
          const isLoaded = Boolean(loaded[lab.id]);
          return (
            <div
              key={lab.id}
              data-active={isActive ? "true" : undefined}
              className={isActive ? "absolute inset-0" : "hidden"}
              aria-hidden={!isActive}
            >
              {isActive && !isLoaded && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white">
                  <Loader2 className="h-6 w-6 animate-spin text-spark-dark" />
                  <p className="px-4 text-center text-[11px] text-ink-muted">
                    Loading {lab.name}…
                  </p>
                </div>
              )}
              <LabEmbed
                key={`${lab.id}:${tokens[lab.id] ?? 0}`}
                url={labEmbedUrl(lab)}
                name={lab.name}
                onLoad={() => onLoaded(lab.id)}
                sandbox={
                  PROXIED_LABS.has(lab.id)
                    ? "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals allow-presentation"
                    : undefined
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LabBrief({ lab }: { lab: Lab }) {
  return (
    <div className="rounded-3xl border border-ink/[0.08] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-spark-dark">
            About this lab
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
            {lab.longDescription}
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-spark-yellow">
          <LabGlyph icon={lab.icon} className="h-5 w-5" />
        </span>
      </div>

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
            In-site iframe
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
  );
}

export function PlaygroundWorkspace() {
  const params = useSearchParams();
  const router = useRouter();
  const { recordLabVisit, progress, favorites } = useApp();
  const initial = getLab(params.get("lab") ?? "") ?? labs[0];
  const [selectedId, setSelectedId] = useState(initial.id);
  // Keep every visited lab mounted so switching back is instant (no reload).
  const [mountedIds, setMountedIds] = useState<string[]>(() => [initial.id]);
  // Per-lab reload token: bumping it remounts only that lab's iframe.
  const [tokens, setTokens] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [category, setCategory] = useState<LabCategoryFilter>("all");
  const visited = useRef<Set<string>>(new Set());

  const selected = useMemo(
    () => getLab(selectedId) ?? labs[0],
    [selectedId],
  );

  const visibleLabs = useMemo(
    () =>
      category === "all"
        ? labs
        : labs.filter((lab) => lab.category === category),
    [category],
  );

  const mounted = useMemo(
    () =>
      mountedIds
        .map((id) => getLab(id))
        .filter((lab): lab is Lab => Boolean(lab)),
    [mountedIds],
  );

  useEffect(() => {
    const fromQuery = getLab(params.get("lab") ?? "");
    if (!fromQuery) return;
    if (fromQuery.id !== selectedId) {
      setSelectedId(fromQuery.id);
    }
    setMountedIds((prev) =>
      prev.includes(fromQuery.id) ? prev : [...prev, fromQuery.id],
    );
  }, [params, selectedId]);

  useEffect(() => {
    if (visited.current.has(selected.id)) return;
    visited.current.add(selected.id);
    recordLabVisit(selected.id);
  }, [selected.id, recordLabVisit]);

  // Warm up: prefetch proxied lab HTML and preconnect to lab origins so the
  // first open of every lab is as fast as possible.
  useEffect(() => {
    const origins = Array.from(
      new Set(
        labs
          .filter((lab) => lab.url && !PROXIED_LABS.has(lab.id))
          .map((lab) => {
            try {
              return new URL(lab.url).origin;
            } catch {
              return null;
            }
          })
          .filter((origin): origin is string => Boolean(origin)),
      ),
    );
    const links = origins.map((origin) => {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = origin;
      document.head.appendChild(link);
      return link;
    });

    const timer = window.setTimeout(() => {
      labs.forEach((lab) => {
        if (PROXIED_LABS.has(lab.id) && lab.url) {
          fetch(labEmbedUrl(lab), { cache: "force-cache" }).catch(() => {});
        }
      });
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      links.forEach((link) => link.remove());
    };
  }, []);

  const selectLab = useCallback(
    (id: string) => {
      setSelectedId(id);
      setMountedIds((prev) =>
        prev.includes(id) ? prev : [...prev, id],
      );
      router.replace(`/playground?lab=${id}`, { scroll: false });
    },
    [router],
  );

  const selectCategory = useCallback(
    (next: LabCategoryFilter) => {
      setCategory(next);
      const pool =
        next === "all"
          ? labs
          : labs.filter((lab) => lab.category === next);
      if (pool.length === 0 || pool.some((lab) => lab.id === selectedId)) return;
      const first = pool[0];
      setSelectedId(first.id);
      setMountedIds((prev) =>
        prev.includes(first.id) ? prev : [...prev, first.id],
      );
      router.replace(`/playground?lab=${first.id}`, { scroll: false });
    },
    [router, selectedId],
  );

  const markLoaded = useCallback((id: string) => {
    setLoaded((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  const reload = useCallback(() => {
    const id = selected.id;
    if (!selected.url) return;
    setLoaded((prev) => ({ ...prev, [id]: false }));
    setTokens((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, [selected.id, selected.url]);

  const launchInline = useCallback(() => {
    reload();
    document
      .getElementById("live-lab")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [reload]);

  const completed = Object.keys(progress).length;

  return (
    <div className="container-wide">
      <div
        className="mb-4 flex flex-wrap items-center gap-1 rounded-2xl border border-ink/[0.08] bg-white p-1.5 shadow-[0_20px_60px_-50px_rgba(17,17,17,0.4)]"
        role="tablist"
        aria-label="Filter laboratories by category"
      >
        {CATEGORY_TABS.map((tab) => {
          const count =
            tab.id === "all"
              ? labs.length
              : labs.filter((lab) => lab.category === tab.id).length;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectCategory(tab.id)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold transition-colors sm:flex-none",
                active
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:bg-warm hover:text-ink",
              )}
            >
              <tab.icon
                className={cn(
                  "h-3.5 w-3.5",
                  active ? "text-spark-yellow" : "text-ink-muted/70",
                )}
              />
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] font-bold tabular-nums",
                  active
                    ? "bg-white/10 text-spark-light"
                    : "bg-warm text-ink-muted",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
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
            <nav className="grid max-h-[46vh] grid-cols-1 gap-1 overflow-y-auto pr-1 lg:max-h-none lg:overflow-visible">
              {visibleLabs.map((lab) => {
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
                        <button
                          type="button"
                          onClick={launchInline}
                          className="mt-2.5 w-full rounded-lg bg-spark-yellow px-2 py-1.5 text-[9.5px] font-semibold text-ink transition-colors hover:bg-spark-gold"
                        >
                          Launch lab
                        </button>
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
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  {selected.category === "hardware" ? (
                    <Cpu className="h-3 w-3 text-spark-dark" />
                  ) : (
                    <Code2 className="h-3 w-3 text-spark-dark" />
                  )}
                  {selected.category === "hardware"
                    ? "Hardware lab"
                    : "Software lab"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1.5 text-[9px] font-semibold text-ink-muted">
                  <Sparkles className="h-3 w-3 text-spark-dark" />
                  {progress[selected.id]?.percent ?? 0}% explored
                </span>
              </div>
            </div>
          </div>

          <LabStage
            active={selected}
            mounted={mounted}
            tokens={tokens}
            loaded={loaded}
            onLoaded={markLoaded}
            onReload={reload}
          />

          <LabBrief lab={selected} />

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
                  const pool = visibleLabs.some((lab) => lab.id === selected.id)
                    ? visibleLabs
                    : labs;
                  const index = pool.findIndex((lab) => lab.id === selected.id);
                  const next = pool[(index + 1) % pool.length];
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
    </div>
  );
}
