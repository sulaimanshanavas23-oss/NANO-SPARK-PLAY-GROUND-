import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Blocks } from "lucide-react";
import { BlockCodingLab } from "@/src/components/labs/block-coding-lab";

export const metadata: Metadata = {
  title: "Block Coding Lab",
  description:
    "Learn programming logic with drag-and-drop blocks. Guide a robot through five levels and see your blocks turn into real code.",
};

export default function BlockCodingPage() {
  return (
    <section className="section-pad">
      <div className="container-wide">
        <div className="mb-5 flex items-center gap-3">
          <Link
            href="/playground?lab=block-coding"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-[11px] font-semibold text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Playground
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
            <Blocks className="h-3.5 w-3.5" /> Lab 14
          </span>
        </div>
        <BlockCodingLab />
      </div>
    </section>
  );
}
