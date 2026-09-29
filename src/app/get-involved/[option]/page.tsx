import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { forms, involveFormIds } from "@/content/forms";
import { DynamicForm } from "@/components/DynamicForm";
import { Container, Eyebrow, TextLink } from "@/components/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return involveFormIds.map((option) => ({ option }));
}

export async function generateMetadata(props: PageProps<"/get-involved/[option]">): Promise<Metadata> {
  const def = forms[(await props.params).option];
  return def ? { title: def.title, description: def.intro[0] } : {};
}

export default async function InvolveFormPage(props: PageProps<"/get-involved/[option]">) {
  const { option } = await props.params;
  const def = forms[option];
  if (!def || option === "contact") notFound();

  return (
    <div className="bg-gradient-to-b from-brand-50 via-white to-white">
      <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <TextLink href="/get-involved">All ways to get involved</TextLink>
          <Eyebrow className="mt-8">{def.eyebrow}</Eyebrow>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{def.heading}</h1>
          <div className="mt-5 space-y-3 leading-relaxed text-muted">
            {def.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          {def.highlights && (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {def.highlights.map((h) => (
                <li key={h.title} className="rounded-2xl border border-line bg-white p-4">
                  <p className="font-display text-sm font-semibold text-navy-900">{h.title}</p>
                  <p className="mt-1 text-sm text-muted">{h.text}</p>
                </li>
              ))}
            </ul>
          )}

          {def.note && (
            <p className="mt-6 flex gap-3 rounded-2xl bg-sun-50 p-4 text-sm leading-relaxed text-navy-900">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-600" />
              {def.note}
            </p>
          )}

          <p className="mt-6 text-sm text-muted">
            What happens next: our team reviews every application and gets in touch with you.
          </p>
        </aside>

        <DynamicForm def={def} />
      </Container>
    </div>
  );
}
