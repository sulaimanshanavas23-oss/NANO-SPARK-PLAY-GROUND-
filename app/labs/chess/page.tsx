import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Crown } from "lucide-react";
import { ChessLab } from "@/src/components/labs/chess-lab";

export const metadata: Metadata = {
  title: "Chess Game Lab",
  description:
    "Learn chess piece by piece and play against a friendly computer. Capturing, checking and checkmating explained for young learners.",
};

export default function ChessPage() {
  return (
    <section className="section-pad">
      <div className="container-wide">
        <div className="mb-5 flex items-center gap-3">
          <Link
            href="/playground?lab=chess"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-[11px] font-semibold text-ink-muted transition-colors hover:bg-warm hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Playground
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
            <Crown className="h-3.5 w-3.5" /> Lab 15
          </span>
        </div>
        <ChessLab />
      </div>
    </section>
  );
}
