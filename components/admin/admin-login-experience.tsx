"use client";

import dynamic from "next/dynamic";
import { Loader2, Sparkles } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

const LabUniverseStage = dynamic(
  () =>
    import("@/components/admin/lab-universe").then(
      (module) => module.LabUniverseStage,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050506] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,193,7,0.16),transparent_55%)]" />
        <div className="relative flex flex-col items-center gap-4">
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-spark-yellow/30 bg-spark-yellow/10">
            <Sparkles className="h-6 w-6 animate-pulse text-spark-yellow" />
            <span className="absolute inset-0 -z-10 animate-ping rounded-2xl bg-spark-yellow/20" />
          </span>
          <div className="text-center">
            <p className="font-display text-sm font-semibold">
              Booting the lab universe…
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-white/35">
              <Loader2 className="h-3 w-3 animate-spin" /> Twenty-two labs
            </p>
          </div>
        </div>
      </div>
    ),
  },
);

export function AdminLoginExperience({
  mockMode = false,
}: {
  mockMode?: boolean;
}) {
  return (
    <section className="relative min-h-screen bg-[#050506] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen lg:h-full lg:grid-cols-[58fr_42fr] xl:grid-cols-[59fr_41fr]">
        <div className="admin-clay-dark-bg relative h-[420px] p-3 sm:h-[500px] sm:p-4 lg:h-full lg:p-5">
          <div className="admin-clay-dark-panel relative h-full w-full overflow-hidden rounded-[26px] sm:rounded-[32px]">
            <LabUniverseStage />
          </div>
        </div>
        <div className="relative min-h-0 bg-white lg:h-full lg:overflow-y-auto">
          <AdminLoginForm mockMode={mockMode} />
        </div>
      </div>
    </section>
  );
}
