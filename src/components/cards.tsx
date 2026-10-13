import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { Program } from "@/content/programs";
import type { Story } from "@/content/stories";
import type { InvolveOption } from "@/content/involve";
import { accentClasses, cx, Icon, Photo, TextLink } from "./ui";

export function ProgramFeature({ program, flip }: { program: Program; flip?: boolean }) {
  const a = accentClasses[program.accent];
  return (
    <article
      id={program.slug}
      className="grid scroll-mt-24 items-center gap-6 rounded-[2rem] border border-line bg-white p-4 shadow-card sm:gap-8 sm:p-8 lg:grid-cols-2 lg:gap-12"
    >
      <Photo src={program.image} caption={program.photo} tone={a.tone} className={cx("aspect-[4/3]", flip && "lg:order-2")} />
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="font-display text-4xl font-bold text-line">{program.number}</span>
          <span className={cx("rounded-full px-3 py-1 text-xs font-semibold", a.chip)}>{program.focus}</span>
        </div>
        <h2 className="mt-3 text-3xl font-semibold">{program.name}</h2>
        <p className="mt-3 leading-relaxed text-muted">{program.summary}</p>
        <h3 className="mt-6 font-display text-sm font-semibold uppercase tracking-wider text-navy-800">What we work on</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {program.workOn.map((w) => (
            <li key={w} className="flex items-center gap-2 text-[0.95rem]">
              <Check aria-hidden className="size-4 shrink-0 text-sun-500" />
              {w}
            </li>
          ))}
        </ul>
        <div className="mt-7">
          <TextLink href={`/programs/${program.slug}`}>Explore {program.name}</TextLink>
        </div>
      </div>
    </article>
  );
}

export function ProgramCard({ program }: { program: Program }) {
  const a = accentClasses[program.accent];
  return (
    <Link
      href={`/programs/${program.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow hover:shadow-card-hover"
    >
      <Photo src={program.image} caption={program.photo} tone={a.tone} className="aspect-[16/10] rounded-none border-0" />
      <div className="flex flex-1 flex-col p-6">
        <span className={cx("self-start rounded-full px-3 py-1 text-xs font-semibold", a.chip)}>{program.focus}</span>
        <h3 className="mt-3 text-xl font-semibold">{program.name}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{program.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-medium text-navy-800 group-hover:text-sun-600">
          Learn More <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function StoryCard({ story }: { story: Story }) {
  return (
    <Link
      href={`/impact/stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow hover:shadow-card-hover"
    >
      <Photo src={story.image} caption={story.photo} tone="sun" className="aspect-[16/10] rounded-none border-0" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sun-600">{story.programName}</p>
        <h3 className="mt-2 text-xl font-semibold">{story.title}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{story.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-medium text-navy-800 group-hover:text-sun-600">
          Read Story <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function InvolveCard({ option }: { option: InvolveOption }) {
  const featured = option.slug === "donate";
  return (
    <Link
      href={option.href}
      className={cx(
        "group flex flex-col rounded-3xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-card-hover",
        featured ? "border-sun-400/50 bg-sun-50 shadow-card" : "border-line bg-white shadow-card",
      )}
    >
      <span
        className={cx(
          "grid size-12 place-items-center rounded-2xl",
          featured ? "bg-sun-500 text-white" : "bg-brand-50 text-navy-800 group-hover:bg-navy-800 group-hover:text-white",
          "transition-colors",
        )}
      >
        <Icon name={option.icon} className="size-6" />
      </span>
      <h3 className="mt-5 text-lg font-semibold">{option.title}</h3>
      <p className="mt-1.5 flex-1 text-[0.95rem] text-muted">{option.line}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-medium text-navy-800 group-hover:text-sun-600">
        {option.cta} <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
