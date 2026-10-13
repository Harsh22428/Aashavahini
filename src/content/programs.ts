export type ProgramSlug = "jeevan-dhara" | "swasth-saathi" | "shiksha-har-ghar";

export type Program = {
  slug: ProgramSlug;
  number: string;
  name: string;
  focus: string;
  area: string;
  accent: "sun" | "brand" | "navy";
  summary: string;
  intro: string[];
  workOn: string[];
  /** Describes the photo: placeholder caption, and alt text once `image` is set. */
  photo: string;
  image?: string;
  impactLabel: string;
};

export const programs: Program[] = [
  {
    slug: "jeevan-dhara",
    number: "01",
    name: "Jeevan Dhara",
    focus: "Food • Water • Nutrition",
    area: "Food & nutrition initiatives",
    accent: "sun",
    summary:
      "Jeevan Dhara focuses on supporting vulnerable individuals and families with essential food, nutrition and safe-water initiatives.",
    intro: [
      "Access to nutritious food and safe drinking water is the foundation of a healthy life. Yet for many families, these everyday essentials remain uncertain — especially during difficult periods.",
      "Through Jeevan Dhara, we work with communities to provide food support, strengthen nutrition and improve access to safe water, with care and dignity at every step.",
    ],
    workOn: [
      "Food support",
      "Nutrition initiatives",
      "Safe drinking water",
      "Community distribution",
      "Emergency support",
    ],
    photo: "Volunteers serving a cooked meal to an elderly woman at a community food distribution",
    image: "/images/food-serving.jpg",
    impactLabel: "Food & nutrition initiatives",
  },
  {
    slug: "swasth-saathi",
    number: "02",
    name: "Swasth Saathi",
    focus: "Health • Care • Awareness",
    area: "Health & medical support",
    accent: "brand",
    summary:
      "Swasth Saathi aims to improve access to basic healthcare, preventive awareness and medical support for communities that may face barriers to timely care.",
    intro: [
      "Timely healthcare can change the course of a life. But distance, cost and lack of awareness often stand between people and the care they need.",
      "Swasth Saathi — a ‘health companion’ — brings health check-ups, awareness and medical assistance closer to the communities we work with.",
    ],
    workOn: [
      "Health check-up activities",
      "Medical assistance",
      "Health awareness",
      "Preventive care",
      "Community health initiatives",
    ],
    photo: "A doctor listening to a young girl's heartbeat at a community health camp",
    image: "/images/health-checkup.jpg",
    impactLabel: "Health & medical support",
  },
  {
    slug: "shiksha-har-ghar",
    number: "03",
    name: "Shiksha Har Ghar",
    focus: "Education • Digital Learning • Opportunities",
    area: "Education & digital learning",
    accent: "navy",
    summary:
      "Shiksha Har Ghar works towards making learning more accessible by supporting children and young people with educational resources, digital learning and guidance.",
    intro: [
      "Education opens doors — to confidence, opportunity and a better future. Shiksha Har Ghar (‘education in every home’) works so that no child is held back by a lack of resources.",
      "We support children and young people with learning materials, digital skills and guidance that help them take the next step.",
    ],
    workOn: [
      "Learning materials",
      "Digital education",
      "Basic computer learning",
      "Educational support",
      "Career & learning guidance",
    ],
    photo: "Children raising their hands in an open-air class as a volunteer writes the alphabet on a blackboard",
    image: "/images/education-outdoor-class.jpg",
    impactLabel: "Education & digital learning",
  },
];

export const getProgram = (slug: string) => programs.find((p) => p.slug === slug);

export const supportOptions = [
  { value: "jeevan-dhara", label: "Jeevan Dhara", hint: "Food • Water • Nutrition" },
  { value: "swasth-saathi", label: "Swasth Saathi", hint: "Health • Medical Support" },
  { value: "shiksha-har-ghar", label: "Shiksha Har Ghar", hint: "Education • Digital Learning" },
  {
    value: "most-needed",
    label: "Where Most Needed",
    hint: "Support the area where assistance is currently most needed.",
  },
];
