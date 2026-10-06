import type { Metadata } from "next";
import { programs } from "@/content/programs";
import { ProgramFeature } from "@/components/cards";
import { ButtonLink, Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Our Programs",
  description: "Jeevan Dhara, Swasth Saathi and Shiksha Har Ghar — our programs in food, health and education.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero eyebrow="What we do" title="Our Programs">
        <p>
          Our programs are designed around some of the most essential needs of individuals and families — food and
          nutrition, healthcare and education.
        </p>
        <p>
          We work with communities to understand their needs and develop practical initiatives that provide meaningful
          support.
        </p>
      </PageHero>

      <Container className="space-y-8 pb-20">
        {programs.map((p, i) => (
          <ProgramFeature key={p.slug} program={p} flip={i % 2 === 1} />
        ))}
      </Container>

      <section className="bg-surface">
        <Container className="flex flex-col items-center gap-5 py-16 text-center">
          <h2 className="text-3xl font-semibold">Want to support a program?</h2>
          <p className="max-w-xl text-lg text-muted">
            Choose a program to support, sponsor a specific need, or give your time as a volunteer.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/get-involved" variant="secondary" arrow>
              Get Involved
            </ButtonLink>
            <ButtonLink href="/get-involved/sponsor-a-need" variant="outline">
              Sponsor a Need
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
