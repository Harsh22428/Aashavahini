import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { forms } from "@/content/forms";
import { site } from "@/content/site";
import { DynamicForm } from "@/components/DynamicForm";
import { Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Aashavahini Foundation.",
};

const info = [
  { icon: MapPin, label: "Office", value: `${site.name}\n${site.contact.address}` },
  { icon: Phone, label: "Phone", value: site.contact.phone },
  { icon: Mail, label: "Email", value: site.contact.email },
];

export default function ContactPage() {
  return (
    <div className="bg-gradient-to-b from-brand-50 via-white to-white">
      <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <div>
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Let&apos;s Connect</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Whether you want to support our work, volunteer, explore a partnership or simply learn more about
            Aashavahini Foundation, we&apos;d be happy to hear from you.
          </p>
          <ul className="mt-10 space-y-4">
            {info.map(({ icon: I, label, value }) => (
              <li key={label} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-50 text-sun-600">
                  <I aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-navy-900">{label}</p>
                  <p className="mt-0.5 whitespace-pre-line text-muted">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <DynamicForm def={forms.contact} />
      </Container>
    </div>
  );
}
