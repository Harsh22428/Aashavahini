import type { Metadata } from "next";
import { involveOptions } from "@/content/involve";
import { InvolveCard } from "@/components/cards";
import { ButtonLink, Container, PageHero, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Donate, volunteer, sponsor a need, host an activity, partner with us, share your skills, donate in kind or fundraise for Aashavahini Foundation.",
};

const gives = ["Give Money", "Give Time", "Give Skills", "Give Resources", "Give Opportunity"];

const compare = [
  ["Sponsor a Need", "Fund a specific need", "Sponsor a learning kit"],
  ["Host an Activity", "Bring an activity to your location", "An education session at a school"],
  ["Community Partner", "Offer ongoing local support", "A local organisation working with us"],
  ["Share Your Skills", "Contribute a professional or personal skill", "A teacher teaching children"],
  ["Donate in Kind", "Give materials or resources", "Books or computers"],
  ["Fundraise for Us", "Raise funds from your network", "A birthday fundraiser"],
];

export default function GetInvolvedPage() {
  return (
    <>
      <PageHero eyebrow="Get Involved" title="Be a Part of the Change">
        <p>
          Every person can contribute in a different way. You can support our work through a donation, your time, your
          skills, your network or a partnership. Find the one that feels right for you.
        </p>
      </PageHero>

      <Container>
        <ul className="-mt-2 flex flex-wrap gap-2 pb-4">
          {gives.map((g) => (
            <li key={g} className="rounded-full bg-sun-50 px-4 py-1.5 font-display text-sm font-medium text-sun-600">
              {g}
            </li>
          ))}
        </ul>
      </Container>

      <Section className="pt-8!">
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {involveOptions.map((o) => (
            <InvolveCard key={o.slug} option={o} />
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <h2 className="text-2xl font-semibold sm:text-3xl">Not sure which option fits?</h2>
        <p className="mt-2 text-muted">Here&apos;s how the different ways of getting involved compare.</p>
        <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-white shadow-card">
          <table className="w-full min-w-[36rem] text-left text-[0.95rem]">
            <thead className="bg-brand-50 font-display text-sm text-navy-900">
              <tr>
                <th scope="col" className="px-5 py-4 font-semibold">Option</th>
                <th scope="col" className="px-5 py-4 font-semibold">What you do</th>
                <th scope="col" className="px-5 py-4 font-semibold">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {compare.map(([o, what, ex]) => (
                <tr key={o}>
                  <th scope="row" className="px-5 py-4 font-medium text-navy-900">{o}</th>
                  <td className="px-5 py-4 text-muted">{what}</td>
                  <td className="px-5 py-4 text-muted">{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <p className="text-muted">Still have questions?</p>
          <ButtonLink href="/contact" variant="outline">
            Talk to Us
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
