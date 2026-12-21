import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  CircuitBoard,
  Lightbulb,
  PackageOpen,
  Play,
} from "lucide-react";
import { Hero } from "@/components/hero/hero";
import { Marquee } from "@/components/shared/marquee";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { LearningPathway } from "@/components/learning-journey/learning-pathway";
import { LabCard } from "@/components/laboratories/lab-card";
import { buttonClass } from "@/components/shared/button";
import { assets } from "@/src/lib/assets";
import { labs } from "@/src/lib/labs";
import { stats } from "@/src/lib/site";
import { cn } from "@/src/lib/utils";

const studentFeatures = [
  "Hands-on workshops",
  "Project demonstrations",
  "Robotics experiments",
  "Embedded development",
  "Mentorship",
  "Collaborative builds",
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="pb-6 pt-8 sm:pt-10">
        <div className="container-wide grid gap-4 sm:grid-cols-2">
          <Reveal delay={0.08}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-ink/10">
              <Image
                src={assets.images.classroom}
                alt="A Nano Spark classroom teaching session with students and technology"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
              <span className="absolute bottom-3 left-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                Workshops &amp; classes
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border border-ink/10">
              <Image
                src={assets.images.droneLab}
                alt="Students working with drones and robotics in the Nano Spark lab"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
              <span className="absolute bottom-3 left-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                Robotics experiments
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <Marquee
        className="mt-14"
        items={[
          "Learn",
          "Build",
          "Experiment",
          "Debug",
          "Innovate",
          "Solve",
          "Small Ideas. Big Impact.",
          "Nano Spark",
        ]}
      />

      <section className="border-b border-ink/[0.06] bg-white">
        <div className="container-wide grid grid-cols-2 divide-ink/[0.06] py-8 sm:grid-cols-4 sm:divide-x">
          {stats.map((stat) => (
            <Reveal key={stat.label} className="px-4 py-4 text-center sm:py-2">
              <p className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {stat.value === "∞" ? (
                  <span className="text-spark-dark">{stat.value}</span>
                ) : (
                  stat.value
                )}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 dark-circuit opacity-90" />
        <div className="container-wide relative section-pad">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow text-spark-light/80">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-spark-yellow" />
                Exploded view experience
              </p>
              <h2 className="text-display-2 mt-4 text-balance">
                Take the campus{" "}
                <span className="text-spark-yellow">apart.</span>
              </h2>
              <p className="mt-5 max-w-md text-[14px] leading-relaxed text-white/55">
                The Nano Playground campus is not a background image. Every
                station is a real 3D object. Assemble the labs, explode them
                into their components and rebuild the environment.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/explore" className={buttonClass("primary")}>
                  <Boxes className="h-4 w-4" /> Open the campus
                </Link>
                <Link
                  href="/playground"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Launch a lab <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="mt-4 text-[11px] text-white/35">
                Use Explode, Assemble, Reset, Rotate and Zoom inside the campus controls.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: Boxes,
                  title: "Assembled",
                  body: "Twenty-two labs connected by illuminated golden pathways.",
                  active: true,
                },
                {
                  icon: PackageOpen,
                  title: "Exploded",
                  body: "Platforms separate, components float and the camera reframes.",
                },
                {
                  icon: CircuitBoard,
                  title: "Reassembled",
                  body: "Reset to the full campus and enter any station.",
                },
              ].map((item, index) => (
                <Reveal
                  key={item.title}
                  delay={index * 0.1}
                  className="h-full"
                >
                  <div
                    className={cn(
                      "flex h-full flex-col rounded-2xl border p-4",
                      item.active
                        ? "border-spark-yellow/40 bg-spark-yellow/[0.08]"
                        : "border-white/10 bg-white/[0.03]",
                    )}
                  >
                    <item.icon className="h-5 w-5 text-spark-yellow" />
                    <p className="mt-3 font-display text-sm font-semibold">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                      {item.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="labs" className="section-pad scroll-mt-24">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Laboratory index"
            title={
              <>
                Twenty-two labs.{" "}
                <span className="text-spark-dark">Every one live.</span>
              </>
            }
            description="Each card opens the lab inside the Playground workspace, where you can inspect its 3D model and run the application right here on the site."
            action={
              <Link href="/playground" className={buttonClass("outline")}>
                Open the workspace <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            {labs.map((lab, index) => (
              <Reveal key={lab.id} delay={(index % 3) * 0.05}>
                <LabCard lab={lab} />
              </Reveal>
            ))}
            <Reveal delay={0.1}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-ink/10 bg-white p-6">
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-spark-yellow text-ink">
                    <Lightbulb className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">
                    Every lab includes
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-[12.5px] text-ink-muted">
                    {[
                      "A dedicated 3D campus station",
                      "Skills and concepts covered",
                      "Embedded or external launch",
                      "Favorites and recent activity",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-spark-dark" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/dashboard"
                  className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink hover:text-spark-dark"
                >
                  See your progress <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-wide">
          <div className="max-w-3xl">
            <SectionHeading
              eyebrow="The learning journey"
              title={
                <>
                  The Toolbox{" "}
                  <span className="text-spark-dark">Students Learn With</span>
                </>
              }
              description="From Scratch for absolute beginners to Python and VS Code for advanced AI projects — every tool has a place in the journey."
              action={
                <Link href="/learn" className={buttonClass("outline")}>
                  See the full journey <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </div>

          <div className="mt-12">
            <LearningPathway compact />
          </div>
        </div>
      </section>

      <section className="bg-warm section-pad">
        <div className="container-wide">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <Reveal>
              <SectionHeading
                eyebrow="Student & learning environment"
                title={
                  <>
                    Learn. Build. Innovate.{" "}
                    <span className="text-spark-dark">Together.</span>
                  </>
                }
                description="An ecosystem where students turn ideas into real technology projects through hands-on learning, experimentation and collaboration."
                action={
                  <Link href="/explore" className={buttonClass("dark")}>
                    Explore the labs <ArrowRight className="h-4 w-4" />
                  </Link>
                }
              />
            </Reveal>
            <Reveal delay={0.1}>
              <div className="grid grid-cols-2 gap-2">
                {studentFeatures.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 rounded-xl border border-ink/[0.07] bg-white px-3 py-2.5 text-[11.5px] text-ink-muted"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-spark-dark" />
                    {feature}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-spark-yellow">
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-30" />
        <div className="container-wide relative flex flex-col items-start justify-between gap-8 py-14 lg:flex-row lg:items-center lg:py-20">
          <div className="flex items-start gap-5">
            <div className="relative hidden h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-card sm:block">
              <Image
                src={assets.branding.mark}
                alt="Nano Spark logo"
                fill
                sizes="80px"
                className="object-contain p-1.5"
              />
            </div>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-spark-light">
                <Lightbulb className="h-3 w-3" /> Small Ideas. Big Impact.
              </p>
              <h2 className="text-display-2 mt-4 max-w-xl text-balance font-display font-extrabold">
                Ready to build something that matters?
              </h2>
              <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-ink/70">
                Twenty-two labs, sixteen tools and one campus. Pick a station and
                start experimenting — or sign in to save your progress.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/playground" className={buttonClass("dark", "lg")}>
              <Play className="h-4 w-4 fill-current" /> Start learning
            </Link>
            <Link href="/auth" className={buttonClass("outline", "lg")}>
              Create account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
