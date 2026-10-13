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
        <Container className="grid items-center gap-8 py-10 sm:py-16 lg:grid-cols-2 lg:gap-10 lg:py-20">
          <div>
            <Eyebrow>About Us</Eyebrow>
            <h1 className="mt-3 text-[2.1rem] font-semibold leading-tight sm:text-5xl">About Aashavahini Foundation</h1>
            <div className="mt-5 space-y-4 text-base sm:text-lg leading-relaxed text-muted">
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
          <Photo
            src="/images/food-community-meal.jpg"
            caption="A volunteer serving a meal to families and children gathered in a village courtyard"
            tone="brand"
            priority
            className="aspect-[4/3]"
          />
        </Container>
      </section>

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] bg-navy-900 p-6 text-white sm:p-10">
            <Eyebrow className="text-sun-400">Our Vision</Eyebrow>
            <p className="mt-4 font-display text-xl leading-snug font-medium text-white sm:text-[1.7rem]">
              A future where every person has the opportunity to live with dignity, learn, grow and thrive.
            </p>
          </div>
          <div className="rounded-[2rem] bg-sun-50 p-6 sm:p-10">
            <Eyebrow>Our Mission</Eyebrow>
            <p className="mt-4 text-base leading-relaxed text-navy-900 sm:text-lg">
              To identify community needs and create practical, transparent and sustainable initiatives in education,
              healthcare, food and nutrition while bringing individuals, volunteers, donors and organisations together
              for meaningful social impact.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading eyebrow="Our Values" title="What guides us" center />
        <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {values.map(({ icon: I, title, text }) => (
            <div key={title} className="flex gap-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:block sm:p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-navy-800">
                <I aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-semibold sm:mt-5">{title}</h3>
                <p className="mt-1 text-muted sm:mt-1.5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="How We Work" title="Listen → Act → Document → Learn → Improve" center />
        <ol className="mt-8 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {how.map(({ icon: I, title, text }, i) => (
            <li key={title} className="relative flex items-center gap-4 rounded-3xl border border-line bg-white p-4 shadow-card sm:block sm:p-6 sm:text-center">
              <span className="absolute top-4 left-5 hidden font-display text-sm font-bold text-line sm:block">0{i + 1}</span>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sun-50 text-sun-600 sm:mx-auto sm:size-14">
                <I aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-semibold sm:mt-4">{i + 1}. {title}</h3>
                <p className="mt-0.5 text-sm text-muted sm:mt-1">{text}</p>
              </div>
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
