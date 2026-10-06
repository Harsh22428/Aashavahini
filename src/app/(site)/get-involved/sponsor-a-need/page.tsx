import type { Metadata } from "next";
import { sponsorNeeds } from "@/content/involve";
import { programs } from "@/content/programs";
import { formatINR } from "@/lib/donation";
import { ButtonLink, Container, PageHero, Section, TextLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sponsor a Need",
  description: "Choose a specific community need to support and see your contribution turn into direct action.",
};

export default function SponsorPage() {
  return (
    <>
      <PageHero eyebrow="Sponsor a Need" title="Support a Specific Community Need">
        <p>
          Choose a specific need you would like to support and help us turn your contribution into direct community
          action. Unlike a general donation, you&apos;ll know exactly what your support goes towards.
        </p>
      </PageHero>

      <Container className="pb-4">
        <TextLink href="/get-involved">All ways to get involved</TextLink>
      </Container>

      {programs.map((p, i) => {
        const needs = sponsorNeeds.filter((n) => n.program === p.slug);
        return (
          <Section key={p.slug} tone={i % 2 ? "surface" : "white"} className="py-12!">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-semibold">{p.name}</h2>
              <p className="text-sm font-medium text-muted">{p.focus}</p>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {needs.map((n) => (
                <div key={n.slug} className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-card">
                  <h3 className="text-lg font-semibold">{n.title}</h3>
                  <p className="mt-2 flex-1 text-muted">{n.text}</p>
                  <div className="mt-5 flex items-center justify-between gap-4">
                    <p className="font-display font-semibold text-navy-800">
                      {n.amount ? formatINR(n.amount) : "Any amount"}
                    </p>
                    <ButtonLink href={`/donate?program=${p.slug}&need=${n.slug}`} className="px-5 py-2.5 text-sm">
                      SPONSOR NOW
                    </ButtonLink>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        );
      })}
    </>
  );
}
