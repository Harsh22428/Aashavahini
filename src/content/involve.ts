export type InvolveOption = {
  slug: string;
  icon:
    | "heart"
    | "hand"
    | "target"
    | "map-pin"
    | "users"
    | "graduation"
    | "gift"
    | "megaphone"
    | "building";
  title: string;
  line: string;
  cta: string;
  href: string;
};

export const involveOptions: InvolveOption[] = [
  {
    slug: "donate",
    icon: "heart",
    title: "Donate",
    line: "Support our work financially.",
    cta: "Become a Donor",
    href: "/donate",
  },
  {
    slug: "volunteer",
    icon: "hand",
    title: "Volunteer",
    line: "Give your time and energy.",
    cta: "Volunteer With Us",
    href: "/get-involved/volunteer",
  },
  {
    slug: "sponsor-a-need",
    icon: "target",
    title: "Sponsor a Need",
    line: "Support a specific community need.",
    cta: "Explore",
    href: "/get-involved/sponsor-a-need",
  },
  {
    slug: "host-an-activity",
    icon: "map-pin",
    title: "Host an Activity",
    line: "Bring a meaningful activity to your community.",
    cta: "Host With Us",
    href: "/get-involved/host-an-activity",
  },
  {
    slug: "community-partner",
    icon: "users",
    title: "Community Partner",
    line: "Work with us to create local impact.",
    cta: "Partner With Us",
    href: "/get-involved/community-partner",
  },
  {
    slug: "share-your-skills",
    icon: "graduation",
    title: "Share Your Skills",
    line: "Put your skills to meaningful use.",
    cta: "Share Your Skills",
    href: "/get-involved/share-your-skills",
  },
  {
    slug: "donate-in-kind",
    icon: "gift",
    title: "Donate in Kind",
    line: "Give useful resources and materials.",
    cta: "Offer Support",
    href: "/get-involved/donate-in-kind",
  },
  {
    slug: "fundraise",
    icon: "megaphone",
    title: "Fundraise for Us",
    line: "Bring your community together for a cause.",
    cta: "Start Fundraising",
    href: "/get-involved/fundraise",
  },
  {
    slug: "csr-partner",
    icon: "building",
    title: "Corporate / CSR Partner",
    line: "Partner with us through CSR and employee engagement.",
    cta: "Discuss a Partnership",
    href: "/get-involved/csr-partner",
  },
];

/** Amounts are placeholders until the Foundation fixes unit costs. */
export const sponsorNeeds = [
  {
    slug: "food-kit",
    title: "Sponsor a Food Kit",
    program: "jeevan-dhara",
    programName: "Jeevan Dhara",
    text: "Essential food supplies for a family in need.",
    amount: null as number | null,
  },
  {
    slug: "drinking-water",
    title: "Support Drinking-Water Distribution",
    program: "jeevan-dhara",
    programName: "Jeevan Dhara",
    text: "Help communities access safe drinking water.",
    amount: null as number | null,
  },
  {
    slug: "health-activity",
    title: "Support a Health Activity",
    program: "swasth-saathi",
    programName: "Swasth Saathi",
    text: "Contribute towards a community health check-up or awareness activity.",
    amount: null as number | null,
  },
  {
    slug: "medical-assistance",
    title: "Support Basic Medical Assistance",
    program: "swasth-saathi",
    programName: "Swasth Saathi",
    text: "Help connect people with timely basic medical support, where appropriate.",
    amount: null as number | null,
  },
  {
    slug: "learning-materials",
    title: "Sponsor Learning Materials",
    program: "shiksha-har-ghar",
    programName: "Shiksha Har Ghar",
    text: "Books, notebooks and learning kits for a child.",
    amount: null as number | null,
  },
  {
    slug: "digital-learning",
    title: "Support Digital Learning",
    program: "shiksha-har-ghar",
    programName: "Shiksha Har Ghar",
    text: "Contribute towards devices and digital learning sessions.",
    amount: null as number | null,
  },
];
