/**
 * Content for the /partnerships page (IP-07), including partner logos and ways to collaborate.
 */
export interface Photo {
  src: string;
  alt: string;
  position: string;
}

const slider = (file: string) => encodeURI(`/images/slider/${file}`);
const home = (file: string) => encodeURI(`/images/Investment Section home/${file}`);

/** Every partnership CTA opens the contact form with the Partnership category selected. */
export const PARTNER_ENQUIRY = "/contact?type=partnership#enquiry-form";

export const PARTNER_HERO_IMAGE: Photo = { src: "/images/partners-architecture.jpg", alt: "A modern glass office building with reflections of the surrounding city", position: "50% 40%" };

export const PARTNER_LOGOS = [
  { name: "Deutsche Telekom", file: "deutsche-telekom.png" },
  { name: "UBS", file: "ubs.png" },
  { name: "Newmont", file: "newmont.png" },
  { name: "Vodafone", file: "vodafone.png" },
  { name: "Shell", file: "shell.png" },
  { name: "Mercedes-Benz", file: "mercedes-benz.png" },
  { name: "Nexus Mutual", file: "unverified-nexus-mutual.png" },
  { name: "Sauber Motorsport", file: "sauber-motorsport.png" },
  { name: "Allianz", file: "allianz.png" },
] as const;

/* 02 Partnership Philosophy */
export const PRINCIPLES: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Shared Vision",
    text: "Good partnerships start with a common view of where a business or market is heading and what success should look like.",
    image: { src: "/images/home-philosophy-dusk.webp", alt: "A city seen from above at sunset", position: "50% 50%" },
  },
  {
    title: "Complementary Strengths",
    text: "Each partner brings something the other does not, whether capital, market knowledge, technology or operating experience.",
    image: { src: "/images/approach-architecture.jpg", alt: "Two modern buildings reflected in a still pool", position: "50% 55%" },
  },
  {
    title: "Long-Term Alignment",
    text: "Lasting relationships rest on shared priorities, clear expectations and a commitment that extends beyond a single transaction.",
    image: { src: "/images/inv-overview-tower.jpg", alt: "Looking up the curved glass facade of a modern tower", position: "50% 40%" },
  },
];

/* 03 Partnership Opportunities */
export const PARTNER_TYPES: readonly { title: string; text: string; areas: readonly [string, string, string]; image: Photo }[] = [
  {
    title: "Investment & Capital Partners",
    text: "Investors and financial institutions interested in shared opportunities across our sectors of focus.",
    areas: ["Co-investment opportunities", "Joint capital structures", "Shared due diligence"],
    image: { src: "/images/ab-real-assets.jpg", alt: "Aerial view of a dense business district of towers", position: "50% 45%" },
  },
  {
    title: "Corporate & Strategic Partners",
    text: "Established companies seeking growth, transactions or a stronger position in their markets.",
    areas: ["Joint ventures", "Market expansion initiatives", "Strategic business development"],
    image: { src: "/images/partners-hero-boardroom.webp", alt: "A bright boardroom with a long table and white chairs", position: "50% 55%" },
  },
  {
    title: "Technology & Innovation Partners",
    text: "Technology companies and innovators whose capabilities can strengthen businesses and create new services.",
    areas: ["Technology integration", "Digital transformation projects", "Innovation programmes"],
    image: { src: home("Cinematic Server Room Corridor-2.jpg"), alt: "A long corridor of illuminated server racks", position: "50% 50%" },
  },
  {
    title: "International Business Partners",
    text: "Organisations in other markets interested in cross-border opportunities and regional expertise.",
    areas: ["Market entry support", "Cross-border collaboration", "Regional business networks"],
    image: { src: "/images/svc-globe.jpg", alt: "A vintage globe against a dark background", position: "55% 45%" },
  },
];

/* 04 Building Value Together (potential objectives, not promised outcomes) */
export const OBJECTIVES: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Access to New Markets",
    text: "Partnerships can open regions, sectors and customer groups that are difficult to reach alone.",
    image: { src: slider("Sunrise Over the Modern Skyline-1.jpg"), alt: "A glass tower and city skyline at sunrise", position: "70% 55%" },
  },
  {
    title: "Complementary Business Expertise",
    text: "Combining different skills and experience can lead to better-informed decisions on both sides.",
    image: { src: slider("Waterfront Strategy Meeting in Valletta-3.jpg"), alt: "Colleagues in discussion around a meeting table beside a harbour view", position: "58% 45%" },
  },
  {
    title: "Strategic Commercial Opportunities",
    text: "Working together can make larger or more complex opportunities practical to pursue.",
    image: { src: home("Dusk Reflections in the Corporate Plaza-1.jpg"), alt: "Glass office towers and a landscaped plaza at dusk", position: "65% 50%" },
  },
  {
    title: "Innovation & Business Development",
    text: "Shared resources and perspectives can support new products, services and ways of working.",
    image: { src: "/images/svc-technology.jpg", alt: "Streaks of blue light suggesting high-speed data", position: "50% 50%" },
  },
];

/* 05 Partnership Journey */
export const JOURNEY: readonly { title: string; text: string; image: Photo }[] = [
  { title: "Connect", text: "Introduce your business and partnership objectives.", image: { src: slider("Mediterranean Harbor Boardroom View-1.jpg"), alt: "A boardroom overlooking the Valletta harbour", position: "60% 40%" } },
  { title: "Explore", text: "Understand shared interests and complementary capabilities.", image: { src: slider("Executive Desk Overlooking Malta Harbor-2.jpg"), alt: "An executive desk overlooking the Valletta harbour", position: "60% 40%" } },
  { title: "Align", text: "Evaluate potential collaboration and commercial priorities.", image: { src: "/images/ab-governance.jpg", alt: "A boardroom overlooking a city skyline through tall windows", position: "50% 50%" } },
  { title: "Develop", text: "Define appropriate next steps and explore a working relationship.", image: { src: "/images/home-about.webp", alt: "A faceted glass office building at dusk", position: "50% 40%" } },
];
