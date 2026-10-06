import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { programs } from "@/content/programs";
import { stories } from "@/content/stories";
import { StoryCard } from "@/components/cards";
import { accentClasses, ButtonLink, cx, Eyebrow, PageHero, Section, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Our Impact & Stories",
  description: "The progress, experiences and stories behind every Aashavahini initiative.",
};

/**
 * Set real, verified figures here as they are documented.
 * A metric with value `null` is not shown — never invent numbers.
 */
const metrics: { label: string; value: string | null }[] = [
  { label: "People Reached", value: null },
  { label: "Families Supported", value: null },
  { label: "Children Reached", value: null },
  { label: "Community Initiatives", value: null },
];

const steps = ["What we did", "Who we reached", "What changed"];

export default function ImpactPage() {
  const published = metrics.filter((m) => m.value !== null);

  return (
    <>
      <PageHero eyebrow="Impact & Stories" title="Our Impact & Stories">
        <p>
          Impact is more than a number. It is a child getting an opportunity to learn, a family receiving support when
          it matters, or a community gaining access to something essential.
        </p>
        <p>We document our work and share the progress, experiences and stories behind every initiative.</p>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Impact at a Glance" title="Measured with care" />
        {published.length > 0 ? (
          <dl className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {published.map((m) => (
              <div key={m.label} className="rounded-3xl border border-line bg-white p-6 shadow-card">
                <dd className="font-display text-4xl font-bold text-navy-800">{m.value}</dd>
                <dt className="mt-2 text-muted">{m.label}</dt>
              </div>
            ))}
          </dl>
        ) : (
          <div className="mt-8 grid gap-6 rounded-[2rem] border border-dashed border-sun-400/60 bg-sun-50 p-6 sm:mt-10 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="font-display text-2xl font-semibold text-navy-900">Our journey is growing.</p>
              <p className="mt-3 text-lg text-muted">
                Follow our work as we create measurable impact across communities. We will publish verified figures
                here as our programs are documented.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-3">
              {metrics.map((m) => (
                <li key={m.label} className="rounded-2xl bg-white p-4 text-sm font-medium text-navy-800 shadow-card">
                  {m.label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Impact by Program" title="How each program creates change">
          <p>For every initiative, we record what we did, who we reached, and what changed.</p>
        </SectionHeading>
        <div className="mt-10 space-y-5">
          {programs.map((p) => {
            const a = accentClasses[p.accent];
            return (
              <article
                key={p.slug}
                className="grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:gap-6 sm:p-8 lg:grid-cols-[1fr_2fr] lg:items-center"
              >
                <div className="flex gap-4">
                  <span className={cx("w-1.5 shrink-0 rounded-full", a.bar)} />
                  <div>
                    <h3 className="text-2xl font-semibold">{p.name}</h3>
                    <p className="mt-1 text-muted">{p.impactLabel}</p>
                  </div>
                </div>
                <ol className="grid grid-cols-3 gap-2 sm:gap-3">
                  {steps.map((s, i) => (
                    <li key={s} className="relative rounded-2xl bg-surface p-3 sm:p-4">
                      <p className="flex items-center gap-2 font-display text-xs font-semibold text-navy-800 sm:text-sm">
                        {s}
                        {i < steps.length - 1 && <ArrowRight aria-hidden className="hidden size-4 text-sun-500 sm:block" />}
                      </p>
                      <p className="mt-1 text-xs text-muted sm:text-sm">Coming soon</p>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="stories" className="scroll-mt-20">
        <SectionHeading eyebrow="Stories of Hope" title="Stories from the communities we work with">
          <p>Every story is shared with the consent of the people in it.</p>
        </SectionHeading>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.map((s) => (
            <StoryCard key={s.slug} story={s} />
          ))}
        </div>
      </Section>

      <Section tone="navy">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <Eyebrow className="text-sun-400">Be part of the next story</Eyebrow>
            <h2 className="mt-2 text-3xl font-semibold text-white">Help us create more stories of hope.</h2>
          </div>
          <ButtonLink href="/get-involved" arrow>
            Get Involved
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
