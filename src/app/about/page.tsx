import type { Metadata } from "next";
import { BookOpenCheck, Ear, FileText, Hand, HeartHandshake, Lightbulb, RefreshCw, Scale, Sparkles, Users } from "lucide-react";
import { ButtonLink, Container, Eyebrow, Photo, Section, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "About Us",
  description: "Aashavahini Foundation is a community-focused organisation working in education, healthcare, food and nutrition.",
};

const values = [
  { icon: HeartHandshake, title: "Compassion", text: "We begin with empathy and respect." },
  { icon: Sparkles, title: "Dignity", text: "Every person deserves to be treated with dignity." },
  { icon: Scale, title: "Transparency", text: "We believe trust is built through openness and accountability." },
  { icon: Users, title: "Community", text: "Lasting change is stronger when people work together." },
];

const how = [
  { icon: Ear, title: "Listen", text: "Understand community needs." },
  { icon: Hand, title: "Act", text: "Develop practical initiatives." },
  { icon: FileText, title: "Document", text: "Record activities and outcomes." },
  { icon: Lightbulb, title: "Learn", text: "Understand what worked." },
  { icon: RefreshCw, title: "Improve", text: "Make future initiatives stronger." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <Eyebrow>About Us</Eyebrow>
            <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">About Aashavahini Foundation</h1>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Aashavahini Foundation is a community-focused organisation working to create meaningful opportunities
                for people and families facing everyday challenges.
              </p>
              <p>
                Our work focuses on essential areas such as education, healthcare, food and nutrition, with the aim of
                supporting people with dignity and helping communities move towards a more secure and empowered future.
              </p>
            </div>
            <p className="mt-6 text-sm text-muted">
              <span className="font-display font-semibold text-navy-800">Aashavahini</span> — ‘the one who carries
              hope’. <span className="italic">Flowing Hope, Uplifting Lives.</span>
            </p>
          </div>
          <Photo caption="Volunteers and community members together" tone="brand" priority className="aspect-[4/3]" />
        </Container>
      </section>

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] bg-navy-900 p-8 text-white sm:p-10">
            <Eyebrow className="text-sun-400">Our Vision</Eyebrow>
            <p className="mt-4 font-display text-2xl leading-snug font-medium text-white sm:text-[1.7rem]">
              A future where every person has the opportunity to live with dignity, learn, grow and thrive.
            </p>
          </div>
          <div className="rounded-[2rem] bg-sun-50 p-8 sm:p-10">
            <Eyebrow>Our Mission</Eyebrow>
            <p className="mt-4 text-lg leading-relaxed text-navy-900">
              To identify community needs and create practical, transparent and sustainable initiatives in education,
              healthcare, food and nutrition while bringing individuals, volunteers, donors and organisations together
              for meaningful social impact.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Our Values" title="What guides us" center />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: I, title, text }) => (
            <div key={title} className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-navy-800">
                <I aria-hidden className="size-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="How We Work" title="Listen → Act → Document → Learn → Improve" center />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {how.map(({ icon: I, title, text }, i) => (
            <li key={title} className="relative rounded-3xl border border-line bg-white p-6 text-center shadow-card">
              <span className="absolute top-4 left-5 font-display text-sm font-bold text-line">0{i + 1}</span>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-sun-50 text-sun-600">
                <I aria-hidden className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <BookOpenCheck aria-hidden className="mt-1 size-8 shrink-0 text-sun-400" />
            <div>
              <h2 className="text-2xl font-semibold text-white sm:text-3xl">Join us in carrying hope forward.</h2>
              <p className="mt-2 text-white/70">Explore our programs, or find a way to get involved.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/programs" variant="light">
              Our Programs
            </ButtonLink>
            <ButtonLink href="/get-involved" arrow>
              Get Involved
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
