import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export function LegalDocument({
  eyebrow,
  title,
  updated,
  intro,
  sections,
  contactEmail = "nanospark46@gmail.com",
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contactEmail?: string;
}) {
  return (
    <section className="section-pad bg-warm/40">
      <div className="container-wide">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to playground
          </Link>

          <div className="mt-5 rounded-3xl border border-ink/[0.07] bg-white p-6 shadow-soft sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-spark-yellow/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-spark-dark">
              <ShieldCheck className="h-3.5 w-3.5" /> {eyebrow}
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted/70">
              Last Updated: {updated}
            </p>
            <p className="mt-5 text-[13.5px] leading-relaxed text-ink/70">
              {intro}
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {sections.map((section, index) => (
              <div
                key={section.title}
                className="rounded-3xl border border-ink/[0.07] bg-white p-5 sm:p-6"
              >
                <h2 className="flex items-start gap-2.5 font-display text-lg font-semibold text-ink">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink text-[11px] font-bold text-spark-yellow">
                    {index + 1}
                  </span>
                  {section.title}
                </h2>

                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-[13px] leading-relaxed text-ink/70"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="mt-3 space-y-2">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2 text-[13px] leading-relaxed text-ink/70"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-spark-dark" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl border border-ink/[0.07] bg-ink p-6 text-white">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-spark-light/80">
              Questions?
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-white/65">
              For questions about this policy, contact the Nano Playground team.
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-spark-yellow px-4 py-2.5 text-[12px] font-semibold text-ink transition-colors hover:bg-spark-gold"
            >
              <Mail className="h-4 w-4" /> {contactEmail}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
