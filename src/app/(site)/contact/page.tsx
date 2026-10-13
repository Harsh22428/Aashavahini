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
  { icon: MapPin, label: "Office", value: `${site.name}\n${site.contact.address}`, href: undefined },
  { icon: Phone, label: "Phone", value: site.contact.phone, href: site.contact.phoneHref },
  { icon: Mail, label: "Email", value: site.contact.email, href: `mailto:${site.contact.email}` },
];

export default function ContactPage() {
  return (
    <div className="bg-gradient-to-b from-brand-50 via-white to-white">
      <Container className="grid grid-cols-1 gap-8 py-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-14 lg:py-20">
        <div>
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Let&apos;s Connect</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Whether you want to support our work, volunteer, explore a partnership or simply learn more about
            Aashavahini Foundation, we&apos;d be happy to hear from you.
          </p>
          <ul className="mt-8 space-y-3">
            {info.map(({ icon: I, label, value, href }) => (
              <li key={label} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-50 text-sun-600">
                  <I aria-hidden className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-navy-900">{label}</p>
                  {href ? (
                    <a href={href} className="mt-0.5 block break-all text-muted hover:text-sun-600">
                      {value}
                    </a>
                  ) : (
                    <p className="mt-0.5 whitespace-pre-line text-muted">{value}</p>
                  )}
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
