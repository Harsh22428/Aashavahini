import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  Gift,
  GraduationCap,
  HandHeart,
  Heart,
  MapPin,
  Megaphone,
  Target,
  Users,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Section({
  className,
  tone = "white",
  children,
  id,
}: {
  className?: string;
  tone?: "white" | "surface" | "navy";
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cx(
        "py-12 sm:py-16 lg:py-20",
        tone === "surface" && "bg-surface",
        tone === "navy" && "bg-navy-900 text-white",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("font-display text-sm font-semibold uppercase tracking-[0.14em] text-sun-600", className)}>
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  center,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={cx("max-w-2xl", center && "mx-auto text-center")}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <h2 className="text-[1.75rem] font-semibold leading-tight sm:text-4xl">{title}</h2>
      {children && <div className="mt-4 space-y-3 text-base leading-relaxed text-muted sm:text-lg">{children}</div>}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "light";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-sun-500 text-navy-950 hover:bg-sun-400 shadow-sm",
  secondary: "bg-navy-800 text-white hover:bg-navy-700 shadow-sm",
  outline: "border border-navy-800/20 text-navy-800 hover:border-navy-800 hover:bg-brand-50",
  ghost: "text-navy-800 hover:text-sun-600 px-0!",
  light: "bg-white text-navy-900 hover:bg-sun-50",
};

export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 font-display text-[0.95rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    buttonStyles[variant],
    className,
  );
}

export function ButtonLink({
  variant = "primary",
  arrow,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; arrow?: boolean }) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {arrow && <ArrowRight aria-hidden className="size-4" />}
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group -my-2 inline-flex items-center gap-1.5 py-2 font-display text-[0.95rem] font-medium text-navy-800 hover:text-sun-600"
    >
      {children}
      <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/**
 * Real, consented community photos go in /public/images. Until then this shows
 * a branded placeholder that names the photo it should be replaced with.
 *
 * The current images are AI-generated illustrations, so they carry a
 * "Representative image" label. Pass `real` once a slot holds an actual photo.
 */
export function Photo({
  src,
  alt,
  caption,
  className,
  imgClassName,
  tone = "brand",
  priority,
  real,
}: {
  src?: string;
  alt?: string;
  caption: string;
  className?: string;
  /** e.g. an object-position class when the default centre crop cuts the subject */
  imgClassName?: string;
  tone?: "brand" | "sun" | "navy";
  priority?: boolean;
  real?: boolean;
}) {
  if (src) {
    return (
      <div className={cx("relative overflow-hidden rounded-3xl bg-surface", className)}>
        <Image
          src={src}
          alt={alt ?? caption}
          fill
          priority={priority}
          className={cx("object-cover", imgClassName)}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        {!real && (
          <span className="absolute bottom-2 left-2 rounded-full bg-navy-950/60 px-2 py-0.5 text-[0.62rem] font-medium tracking-wide text-white/90">
            Representative image
          </span>
        )}
      </div>
    );
  }
  const bg = {
    brand: "from-brand-50 via-white to-sun-50",
    sun: "from-sun-50 via-white to-brand-50",
    navy: "from-navy-800/10 via-brand-50 to-white",
  }[tone];
  return (
    <div
      role="img"
      aria-label={`Photo placeholder: ${caption}`}
      className={cx(
        "relative flex overflow-hidden rounded-3xl border border-line bg-gradient-to-br",
        bg,
        className,
      )}
    >
      <svg aria-hidden className="absolute -right-10 -bottom-10 size-56 text-sun-400/20" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="22" fill="currentColor" />
        {Array.from({ length: 9 }).map((_, i) => {
          const a = Math.PI + (i * Math.PI) / 8;
          return (
            <line
              key={i}
              x1={50 + Math.cos(a) * 28}
              y1={50 + Math.sin(a) * 28}
              x2={50 + Math.cos(a) * 40}
              y2={50 + Math.sin(a) * 40}
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="relative m-auto flex max-w-[80%] flex-col items-center gap-2 p-6 text-center">
        <Camera aria-hidden className="size-6 text-navy-800/40" />
        <p className="text-sm font-medium text-navy-800/60">{caption}</p>
      </div>
    </div>
  );
}

const iconMap = {
  heart: Heart,
  hand: HandHeart,
  target: Target,
  "map-pin": MapPin,
  users: Users,
  graduation: GraduationCap,
  gift: Gift,
  megaphone: Megaphone,
  building: Building2,
};

export function Icon({ name, className }: { name: keyof typeof iconMap; className?: string }) {
  const C = iconMap[name];
  return <C aria-hidden className={className} />;
}

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white pt-10 pb-8 sm:pt-16 sm:pb-12 lg:pt-20 lg:pb-16">
      <div aria-hidden className="absolute -top-24 right-[-10%] size-96 rounded-full bg-sun-400/15 blur-3xl" />
      <Container className="relative">
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <h1 className="max-w-3xl text-[2.1rem] font-semibold leading-[1.1] sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl space-y-3 text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">{children}</div>}
      </Container>
    </section>
  );
}

export const accentClasses = {
  sun: { chip: "bg-sun-50 text-sun-600", bar: "bg-sun-500", tone: "sun" as const },
  brand: { chip: "bg-brand-50 text-brand-500", bar: "bg-brand-500", tone: "brand" as const },
  navy: { chip: "bg-navy-800/8 text-navy-800", bar: "bg-navy-800", tone: "navy" as const },
};
