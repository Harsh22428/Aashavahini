import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStory, stories } from "@/content/stories";
import { StoryCard } from "@/components/cards";
import { ButtonLink, Container, Eyebrow, Photo, Section, TextLink } from "@/components/ui";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/impact/stories/[slug]">): Promise<Metadata> {
  const story = getStory((await props.params).slug);
  return story ? { title: story.title, description: story.excerpt } : {};
}

export default async function StoryPage(props: PageProps<"/impact/stories/[slug]">) {
  const story = getStory((await props.params).slug);
  if (!story) notFound();
  const more = stories.filter((s) => s.slug !== story.slug).slice(0, 3);

  return (
    <>
      <Container className="max-w-3xl py-10 sm:py-16 lg:py-20">
        <TextLink href="/impact#stories">All stories</TextLink>
        <Eyebrow className="mt-8">{story.programName}</Eyebrow>
        <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{story.title}</h1>
        <p className="mt-5 text-xl leading-relaxed text-muted">{story.excerpt}</p>
        <Photo src={story.image} caption={story.photo} tone="sun" priority className="mt-10 aspect-[16/9]" />

        <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
          {story.body.length > 0 ? (
            story.body.map((p) => <p key={p}>{p}</p>)
          ) : (
            <p className="rounded-2xl bg-surface p-6 text-muted">
              The full story will be published soon, once it has been documented with the consent of the people
              involved.
            </p>
          )}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={`/programs/${story.program}`} variant="secondary" arrow>
            About {story.programName}
          </ButtonLink>
          <ButtonLink href="/get-involved" variant="outline">
            Get Involved
          </ButtonLink>
        </div>
      </Container>

      {more.length > 0 && (
        <Section tone="surface">
          <h2 className="text-2xl font-semibold">More Stories of Hope</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {more.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
