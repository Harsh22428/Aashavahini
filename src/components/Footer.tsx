import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/content/site";
import { programs } from "@/content/programs";
import { Container } from "./ui";

const involveLinks = [
  { label: "Donate", href: "/donate" },
  { label: "Volunteer", href: "/get-involved/volunteer" },
  { label: "Sponsor a Need", href: "/get-involved/sponsor-a-need" },
  { label: "Fundraise for Us", href: "/get-involved/fundraise" },
  { label: "CSR Partnership", href: "/get-involved/csr-partner" },
  { label: "All ways to help", href: "/get-involved" },
];

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white/80">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-white p-1.5">
              <Image src="/brand/logo-mark.png" alt="" width={44} height={44} />
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl font-bold text-white">Aashavahini</span>
              <span className="mt-1 block font-display text-[0.62rem] font-semibold tracking-[0.3em] text-sun-400">
                FOUNDATION
              </span>
            </span>
          </div>
          <p className="mt-4 font-display italic text-sun-400">{site.tagline}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/60">
            Working with communities for healthier, educated and empowered lives.
          </p>
        </div>

        <FooterCol title="Our Programs">
          {programs.map((p) => (
            <FooterLink key={p.slug} href={`/programs/${p.slug}`}>
              {p.name}
            </FooterLink>
          ))}
          <FooterLink href="/impact">Impact & Stories</FooterLink>
          <FooterLink href="/about">About Us</FooterLink>
        </FooterCol>

        <FooterCol title="Get Involved">
          {involveLinks.map((l) => (
            <FooterLink key={l.href} href={l.href}>
              {l.label}
            </FooterLink>
          ))}
        </FooterCol>

        <FooterCol title="Contact" className="col-span-2 lg:col-span-1">
          <li className="flex gap-2.5 py-1.5 text-sm">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-400" />
            {site.contact.address}
          </li>
          <li className="flex gap-2.5 py-1.5 text-sm">
            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-400" />
            {site.contact.phone}
          </li>
          <li className="flex gap-2.5 py-1.5 text-sm">
            <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-sun-400" />
            {site.contact.email}
          </li>
          <FooterLink href="/contact">Send us a message</FooterLink>
        </FooterCol>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Every contribution is used with care and accountability.</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-white">{title}</h2>
      <ul className="mt-3 space-y-0.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-block py-1.5 text-sm text-white/70 transition-colors hover:text-sun-400">
        {children}
      </Link>
    </li>
  );
}
