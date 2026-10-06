import type { Metadata } from "next";
import { DonateForm } from "@/components/DonateForm";
import { Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Donate",
  description: "Support education, healthcare, food and nutrition initiatives with Aashavahini Foundation.",
};

export default async function DonatePage(props: PageProps<"/donate">) {
  const sp = await props.searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  return (
    <div className="bg-gradient-to-b from-sun-50 via-white to-white">
      <Container className="py-10 sm:py-16 lg:py-20">
        <div className="max-w-2xl">
          <Eyebrow>Donate</Eyebrow>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Support a Life. Strengthen a Community.</h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">
            Your contribution can help us turn compassion into meaningful action. Whether you choose to support
            education, healthcare, food and nutrition, or where your support is needed most, every contribution moves
            us one step closer to healthier, more empowered communities.
          </p>
        </div>
        <div className="mt-8 sm:mt-12">
          <DonateForm initialProgram={one(sp.program)} initialNeed={one(sp.need)} />
        </div>
      </Container>
    </div>
  );
}
