import { BookOpen, HeartPulse, Soup } from "lucide-react";
import { programs } from "@/content/programs";
import { stories } from "@/content/stories";
import { involveOptions } from "@/content/involve";
import { site } from "@/content/site";
import { InvolveCard, ProgramCard, StoryCard } from "@/components/cards";
import { ButtonLink, Container, Eyebrow, Photo, Section, SectionHeading, TextLink } from "@/components/ui";

const pillars = [
  { icon: BookOpen, title: "Education", text: "Creating access to learning and digital opportunities." },
  { icon: HeartPulse, title: "Health", text: "Supporting healthier lives through healthcare initiatives." },
  { icon: Soup, title: "Food & Nutrition", text: "Helping families access essential food and nutritional support." },
];

const heroPhotos = {
  study: {
    src: "/images/education-reading-circle.jpg",
    caption: "A volunteer reading a picture book with a circle of children beside a blackboard",
  },
  volunteers: {
    src: "/images/education-craft-activity.jpg",
    caption: "Children and a volunteer painting a small model house together under a tree",
  },
  health: {
    src: "/images/health-camp.jpg",
    caption: "Doctors checking patients at a community health camp",
  },
  food: {
    src: "/images/food-distribution-van.jpg",
    caption: "A volunteer serving rice from a food distribution van to a waiting queue",
  },
};

export default function Home() {
  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div aria-hidden className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-sun-400/20 blur-3xl" />
        <div aria-hidden className="absolute top-1/2 -left-40 size-96 rounded-full bg-brand-400/10 blur-3xl" />
        <Container className="relative grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-24">
          <div>
            <Eyebrow className="mb-4">{site.tagline}</Eyebrow>
            <h1 className="text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">
              Creating opportunities for <span className="text-brand-500">healthier</span>,{" "}
              <span className="text-sun-600">educated</span> and empowered communities.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{site.description}</p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
              <ButtonLink href="/programs" variant="secondary" arrow>
                Explore Our Programs
              </ButtonLink>
              <ButtonLink href="/donate">Donate Now</ButtonLink>
            </div>
          </div>

          {/* Phone & tablet: compact grid of photos */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:hidden">
            <Photo {...heroPhotos.study} tone="navy" className="aspect-square sm:aspect-[3/4]" />
            <Photo {...heroPhotos.volunteers} tone="brand" className="aspect-square sm:aspect-[3/4]" />
            <Photo {...heroPhotos.health} tone="sun" className="aspect-square sm:aspect-[3/4]" />
            <Photo {...heroPhotos.food} tone="sun" className="aspect-square sm:aspect-[3/4]" />
          </div>

          {/* Laptop: collage */}
          <div className="hidden grid-cols-2 gap-4 lg:grid">
            <Photo {...heroPhotos.study} tone="navy" priority className="aspect-[4/5]" />
            <div className="grid gap-3 pt-10 sm:gap-4">
              <Photo {...heroPhotos.volunteers} tone="brand" className="aspect-square" />
              <Photo {...heroPhotos.health} tone="sun" className="aspect-[4/3]" />
            </div>
            <Photo {...heroPhotos.food} tone="sun" className="col-span-2 aspect-[21/9]" />
          </div>
        </Container>
      </section>

      {/* 2. Small actions */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Why we exist" title="Small Actions. Meaningful Change.">
              <p>
                Change often begins with something simple — a meal shared, a child supported, a health concern
                addressed or an opportunity created.
              </p>
              <p>
                Aashavahini Foundation works to turn these small acts of support into meaningful and sustainable
                community impact.
              </p>
            </SectionHeading>
            <div className="mt-8 grid gap-3">
              {pillars.map(({ icon: I, title, text }) => (
                <div key={title} className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-50">
                    <I aria-hidden className="size-5 text-sun-600" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-0.5 text-[0.95rem] leading-relaxed text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Photo
            src="/images/community-girl-smiling.jpg"
            caption="A smiling girl holding her schoolbooks while a volunteer talks with children and a mother behind her"
            tone="brand"
            className="hidden aspect-[4/3] sm:flex lg:h-full lg:aspect-auto lg:min-h-[28rem]"
            imgClassName="object-[30%_center]"
          />
        </div>
      </Section>

      {/* 3. Programs */}
      <Section tone="surface">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Our Programs" title="Focused on what matters most">
            <p>Three programs built around the most essential needs of individuals and families.</p>
          </SectionHeading>
          <TextLink href="/programs">View all programs</TextLink>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {programs.map((p) => (
            <ProgramCard key={p.slug} program={p} />
          ))}
        </div>
      </Section>

      {/* 4. Impact teaser */}
      <Section>
        <div className="grid items-center gap-8 rounded-[2rem] bg-gradient-to-br from-navy-900 to-navy-800 p-6 text-white sm:gap-10 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Eyebrow className="text-sun-400">Our Impact</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Impact is more than a number.</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/75">
              It is a child getting an opportunity to learn, a family receiving support when it matters, or a community
              gaining access to something essential.
            </p>
            <div className="mt-8">
              <ButtonLink href="/impact" variant="light" arrow>
                See Our Impact
              </ButtonLink>
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/5 p-6">
            <p className="font-display text-lg font-medium text-sun-400">Our journey is growing.</p>
            <p className="mt-2 text-white/75">
              Follow our work as we create measurable impact across communities. We share verified numbers as our
              programs are documented.
            </p>
          </div>
        </div>
      </Section>

      {/* 5. Stories */}
      <Section tone="surface">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Stories of Hope" title="The people behind the work" />
          <TextLink href="/impact#stories">All stories</TextLink>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {stories.slice(0, 3).map((s) => (
            <StoryCard key={s.slug} story={s} />
          ))}
        </div>
      </Section>

      {/* 6. Get involved */}
      <Section>
        <SectionHeading eyebrow="Get Involved" title="Be a Part of the Change" center>
          <p>Give Money. Give Time. Give Skills. Give Resources. Give Opportunity.</p>
        </SectionHeading>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {involveOptions
            .filter((o) => ["volunteer", "sponsor-a-need", "fundraise", "csr-partner"].includes(o.slug))
            .map((o) => (
              <InvolveCard key={o.slug} option={o} />
            ))}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink href="/get-involved" variant="outline" arrow>
            See all ways to get involved
          </ButtonLink>
        </div>
      </Section>

      {/* 7. Closing CTA */}
      <section className="bg-sun-50">
        <Container className="flex flex-col items-center gap-6 py-16 text-center">
          <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">Support a Life. Strengthen a Community.</h2>
          <p className="max-w-xl text-lg text-muted">Your contribution can help us turn compassion into meaningful action.</p>
          <div className="grid w-full gap-3 sm:flex sm:w-auto sm:flex-wrap sm:justify-center">
            <ButtonLink href="/donate">Donate Now</ButtonLink>
            <ButtonLink href="/get-involved/volunteer" variant="outline">
              Become a Volunteer
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
