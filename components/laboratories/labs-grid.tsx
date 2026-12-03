"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Boxes, Play } from "lucide-react";
import { labsData, type LabDefinition } from "@/src/data/labs";
import { getLab } from "@/src/lib/labs";
import { LabGlyph } from "@/components/shared/icons";
import { LabModelViewer } from "@/components/laboratories/lab-model-viewer";
import { Reveal } from "@/components/shared/reveal";

function LabGridCard({ lab }: { lab: LabDefinition }) {
  const fullLab = getLab(lab.id);
  const [viewerOpen, setViewerOpen] = useState(false);

  return (
    <>
      <div className="group flex h-full flex-col rounded-[26px] border border-ink/[0.08] bg-white p-5 transition-all duration-500 hover:-translate-y-1 hover:border-spark-dark/40 hover:shadow-card">
        <div className="flex items-start justify-between gap-3">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${lab.color}22`, color: lab.color }}
          >
            <LabGlyph icon={lab.icon} className="h-6 w-6" />
          </span>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink-muted/60">
            Lab {String(lab.order).padStart(2, "0")}
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold leading-tight">
          {lab.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-ink-muted">
          {lab.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <Link
            href={`/playground?lab=${lab.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-spark-dark"
          >
            <Play className="h-3 w-3 fill-current" /> Open
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {lab.has3D && fullLab && (
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2.5 text-[11px] font-semibold text-ink-muted transition-colors hover:border-spark-dark/40 hover:text-ink"
            >
              <Boxes className="h-3.5 w-3.5" /> 3D
            </button>
          )}
        </div>
      </div>

      {fullLab && lab.has3D && (
        <LabModelViewer
          lab={fullLab}
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </>
  );
}

export function LabsGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {labsData.map((lab, index) => (
        <Reveal key={lab.id} delay={(index % 3) * 0.04} className="h-full">
          <LabGridCard lab={lab} />
        </Reveal>
      ))}
    </div>
  );
}
