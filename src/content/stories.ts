import type { ProgramSlug } from "./programs";

export type Story = {
  slug: string;
  title: string;
  program: ProgramSlug;
  programName: string;
  excerpt: string;
  photo: string;
  /** Leave empty until the story is documented and consent is recorded. */
  body: string[];
};

export const stories: Story[] = [
  {
    slug: "a-meal-when-it-mattered",
    title: "A Meal When It Mattered",
    program: "jeevan-dhara",
    programName: "Jeevan Dhara",
    excerpt:
      "A glimpse into how community support helped a family during a difficult period.",
    photo: "Food support activity",
    body: [],
  },
  {
    slug: "a-step-towards-better-health",
    title: "A Step Towards Better Health",
    program: "swasth-saathi",
    programName: "Swasth Saathi",
    excerpt:
      "How a community health initiative helped connect people with basic healthcare support.",
    photo: "Community health activity",
    body: [],
  },
  {
    slug: "a-new-way-to-learn",
    title: "A New Way to Learn",
    program: "shiksha-har-ghar",
    programName: "Shiksha Har Ghar",
    excerpt:
      "A story of learning, opportunity and the power of access to education.",
    photo: "Children learning together",
    body: [],
  },
];

export const getStory = (slug: string) => stories.find((s) => s.slug === slug);
