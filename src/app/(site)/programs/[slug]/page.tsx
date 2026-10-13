import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getProgram, programs } from "@/content/programs";
import { stories } from "@/content/stories";
import { sponsorNeeds } from "@/content/involve";
import { StoryCard } from "@/components/cards";
import { accentClasses, ButtonLink, Container, cx, Eyebrow, Photo, Section, TextLink } from "@/components/ui";

export function generateStaticParams() {
  return programs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const program = getProgram((await props.params).slug);
  return program ? { title: program.name, description: program.summary } : {};
}

export default async function ProgramPage(props: PageProps<"/programs/[slug]">) {
  const program = getProgram((await props.params).slug);
  if (!program) notFound();

  const a = accentClasses[program.accent];
  const related = stories.filter((s) => s.program === program.slug);
  const needs = sponsorNeeds.filter((n) => n.program === program.slug);

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <Container className="grid items-center gap-10 py-10 sm:py-16 lg:py-20 lg:grid-cols-2">
          <div>
            <TextLink href="/programs">All programs</TextLink>
            <div className="mt-6 flex items-center gap-3">
              <span className="font-display text-5xl font-bold text-line">{program.number}</span>
              <span className={cx("rounded-full px-3 py-1 text-xs font-semibold", a.chip)}>{program.focus}</span>
            </div>
            <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{program.name}</h1>
            <div className="mt-5 space-y-3 text-lg leading-relaxed text-muted">
              {program.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`/donate?program=${program.slug}`}>Support {program.name}</ButtonLink>
              <ButtonLink href="/get-involved/volunteer" variant="outline">
                Volunteer
              </ButtonLink>
            </div>
          </div>
          <Photo src={program.image} caption={program.photo} tone={a.tone} priority className="aspect-[4/3]" />
        </Container>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Eyebrow>Focus areas</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold">What we work on</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {program.workOn.map((w) => (
              <li key={w} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-5 shadow-card">
                <span className={cx("grid size-9 shrink-0 place-items-center rounded-full", a.chip)}>
                  <Check aria-hidden className="size-5" />
                </span>
                <span className="font-medium text-navy-900">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {needs.length > 0 && (
        <Section tone="surface">
          <Eyebrow>Sponsor a Need</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold">Support something specific</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {needs.map((n) => (
              <div key={n.slug} className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-card">
                <h3 className="text-lg font-semibold">{n.title}</h3>
                <p className="mt-2 flex-1 text-muted">{n.text}</p>
                <div className="mt-5">
                  <TextLink href={`/donate?program=${program.slug}&need=${n.slug}`}>Sponsor Now</TextLink>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {related.length > 0 && (
        <Section>
          <Eyebrow>Stories of Hope</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold">From {program.name}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
