import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { LabsGrid } from "@/components/laboratories/labs-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonClass } from "@/components/shared/button";
import { labsData } from "@/src/data/labs";

export function SevenLabsSection() {
  return (
    <section className="relative overflow-hidden border-b border-ink/[0.06] bg-white section-pad">
      <div className="container-wide relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
            <GraduationCap className="h-3.5 w-3.5 text-spark-yellow" />
            {labsData.length} Interactive Labs
          </p>
          <Link href="/explore" className="lab-btn-explore w-fit shrink-0">
            Explore all labs
            <ArrowRight className="lab-btn-explore__icon h-4 w-4" />
          </Link>
        </div>

        <SectionHeading
          className="mt-7"
          eyebrow="Playground labs"
          title={
            <>
              Twenty-two labs.{" "}
              <span className="text-spark-dark">One connected campus.</span>
            </>
          }
          description="Open any lab in the playground workspace, or jump straight into its 3D model. Every station follows the same order as the isometric campus."
          action={
            <Link href="/playground" className={buttonClass("outline", "sm")}>
              Open the workspace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-8">
          <LabsGrid />
        </div>
      </div>
    </section>
  );
}
