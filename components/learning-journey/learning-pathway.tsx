"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Route } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { learningStages } from "@/src/lib/site";
import { cn } from "@/src/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ROAD_PATH = "M 60 60 C 220 8, 340 112, 500 60 S 780 8, 940 60";
const NODES = [
  { x: 60, y: 60 },
  { x: 500, y: 60 },
  { x: 940, y: 60 },
];

export function LearningPathway({ compact = false }: { compact?: boolean }) {
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const element = scope.current;
    if (!element || reduced) return;
    const context = gsap.context(() => {
      const path = element.querySelector<SVGPathElement>(".js-road-path");
      const marker = element.querySelector<SVGCircleElement>(".js-road-marker");

      if (path) {
        const length = path.getTotalLength();
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;

        ScrollTrigger.create({
          trigger: element,
          start: "top 78%",
          end: "bottom 68%",
          onUpdate: (self) => {
            const progress = self.progress;
            path.style.strokeDashoffset = `${length * (1 - progress)}`;
            if (marker) {
              const point = path.getPointAtLength(length * progress);
              marker.setAttribute("cx", String(point.x));
              marker.setAttribute("cy", String(point.y));
              marker.style.opacity = progress > 0.02 && progress < 0.98 ? "1" : "0";
            }
          },
        });
      }

      gsap.fromTo(
        ".js-stage-dot",
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          stagger: 0.2,
          duration: 0.5,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: element,
            start: "top 72%",
          },
        },
      );
    }, element);
    return () => context.revert();
  }, [reduced]);

  return (
    <div ref={scope} className="relative">
      <div className="relative mb-8 hidden lg:block">
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17,17,17,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.05) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <svg
          viewBox="0 0 1000 120"
          fill="none"
          preserveAspectRatio="none"
          className="relative h-[120px] w-full"
          aria-hidden
        >
          <path
            d={ROAD_PATH}
            stroke="rgba(17,17,17,0.12)"
            strokeWidth={2.5}
            strokeDasharray="1 9"
            strokeLinecap="round"
          />
          <path
            className="js-road-path"
            d={ROAD_PATH}
            stroke="url(#road-grad)"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle
            className="js-road-marker"
            cx={NODES[0].x}
            cy={NODES[0].y}
            r={7}
            fill="#F7B500"
            style={{ opacity: 0 }}
          />
          <defs>
            <linearGradient
              id="road-grad"
              x1="0"
              y1="0"
              x2="1000"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFD54F" />
              <stop offset="50%" stopColor="#FFC107" />
              <stop offset="100%" stopColor="#F7B500" />
            </linearGradient>
          </defs>
        </svg>

        {NODES.map((node, index) => (
          <span
            key={learningStages[index].stage}
            className="js-stage-dot absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-ink text-[10px] font-bold text-spark-yellow shadow"
            style={{ left: `${(node.x / 1000) * 100}%`, top: "50%" }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        ))}
      </div>

      <div className="relative grid gap-5 lg:grid-cols-3">
        <div className="pointer-events-none absolute bottom-4 left-4 top-4 w-px bg-ink/10 lg:hidden" />
        {learningStages.map((stage, index) => (
          <motion.div
            key={stage.stage}
            initial={reduced ? false : { opacity: 0, y: 28 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.6,
              delay: index * 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/[0.08] bg-white pl-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-card lg:pl-6",
              compact ? "p-5" : "p-6 lg:p-7",
            )}
          >
            <span
              className="absolute left-4 top-8 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-spark-dark shadow lg:hidden"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
              style={{ backgroundColor: stage.color }}
            />
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-spark-light">
                <Route className="h-3 w-3" />
                {stage.stage}
              </span>
              <span className="font-display text-4xl font-extrabold text-ink/[0.07]">
                0{index + 1}
              </span>
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
              {stage.title}
            </h3>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-spark-dark">
              {stage.subtitle}
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
              {stage.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {stage.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-ink/[0.08] bg-warm px-2.5 py-1 text-[10px] text-ink-muted"
                >
                  {tool}
                </span>
              ))}
            </div>
            <div className="mt-auto flex items-center gap-2 pt-6 text-[11px] font-semibold text-ink/60">
              <span className="h-1 w-6 rounded-full" style={{ backgroundColor: stage.color }} />
              {index === 0
                ? "Get curious"
                : index === 1
                  ? "Go hands-on"
                  : "Ship something real"}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-spark-dark/20 bg-spark-yellow/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] leading-relaxed text-ink-muted">
          <span className="font-semibold text-ink">This is an illustrative pathway, not a gate.</span>{" "}
          Explore any lab or tool independently — the stages simply show how skills connect.
        </p>
        <Link
          href="/tools"
          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-ink transition-colors hover:text-spark-dark"
        >
          Browse all tools <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
