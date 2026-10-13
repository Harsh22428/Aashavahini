import type { ProgramSlug } from "./programs";

export type Story = {
  slug: string;
  title: string;
  program: ProgramSlug;
  programName: string;
  excerpt: string;
  /** Describes the photo: placeholder caption, and alt text once `image` is set. */
  photo: string;
  image?: string;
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
    photo: "A volunteer serving a meal to families and children gathered in a village courtyard",
    image: "/images/food-community-meal.jpg",
    body: [],
  },
  {
    slug: "a-step-towards-better-health",
    title: "A Step Towards Better Health",
    program: "swasth-saathi",
    programName: "Swasth Saathi",
    excerpt:
      "How a community health initiative helped connect people with basic healthcare support.",
    photo: "Doctors checking patients at a community health camp",
    image: "/images/health-camp.jpg",
    body: [],
  },
  {
    slug: "a-new-way-to-learn",
    title: "A New Way to Learn",
    program: "shiksha-har-ghar",
    programName: "Shiksha Har Ghar",
    excerpt:
      "A story of learning, opportunity and the power of access to education.",
    photo: "Two smiling girls with their arms around each other, holding school notebooks",
    image: "/images/education-two-friends.jpg",
    body: [],
  },
];

export const getStory = (slug: string) => stories.find((s) => s.slug === slug);
