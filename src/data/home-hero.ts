export interface HeroSlideV2 {
  id: string;
  /** Short name for the progress indicator and announcements. */
  label: string;
  eyebrow: string;
  /** Two display lines; the second gets the white-to-jade treatment. */
  heading: [string, string];
  description: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  /** Photograph shown in the framed window on the right. */
  image: { src: string; alt: string; position: string };
  /** Full-bleed background photograph behind the whole hero, shown at 10% opacity (decorative). */
  backdrop: { src: string; position: string };
}

const slider = (file: string) => encodeURI(`/images/slider/${file}`);
const backdrop = (file: string, position: string) => ({ src: slider(file), position });

/** Autoplay interval per slide. */
export const HERO_INTERVAL_MS = 8000;

/** Homepage hero (HP-04A copy). Copy and makes no claims about history, figures or credentials. */
export const HERO_SLIDES_V2: readonly HeroSlideV2[] = [
  {
    id: "identity",
    label: "Corporate Vision",
    eyebrow: "KSP Investments",
    heading: ["Strategic Capital.", "Sustainable Growth."],
    description: "Combining investment insight and business expertise to explore growth across industries and changing markets.",
    primary: { label: "Explore Investments", href: "/investments" },
    secondary: { label: "Our Approach", href: "#approach" },
    image: { src: slider("Mediterranean Harbor Boardroom View-1.png"), alt: "A boardroom table with leather chairs before floor-to-ceiling windows overlooking a historic harbour city", position: "50% 45%" },
    backdrop: backdrop("Sunrise Over the Modern Skyline-1.png", "72% 55%"),
  },
  {
    id: "investments",
    label: "Investment Focus",
    eyebrow: "Investing in Potential",
    heading: ["Identifying Potential.", "Building Lasting Value."],
    description: "Exploring businesses, assets and industries with strong fundamentals, growth potential and commercial relevance.",
    primary: { label: "Discover Investments", href: "/investments#sectors" },
    secondary: { label: "Explore Our Expertise", href: "/services" },
    image: { src: slider("Executive Desk Overlooking Malta Harbor-2.png"), alt: "An executive desk with printed charts, a laptop and a pen beside a window overlooking a harbour", position: "55% 55%" },
    backdrop: backdrop("Modern Office Complex at Golden Hour-2.png", "70% 50%"),
  },
  {
    id: "global",
    label: "Global Outlook",
    eyebrow: "Business Without Borders",
    heading: ["Broader Markets.", "Greater Connections."],
    description: "Connecting commercial insight, international markets and business relationships to explore new avenues for growth.",
    primary: { label: "Our Global Outlook", href: "#global-perspective" },
    secondary: { label: "Connect With Us", href: "/contact" },
    image: { src: slider("Waterfront Strategy Meeting in Valletta-3.png"), alt: "Four colleagues in discussion around a marble meeting table beside a harbour view", position: "58% 40%" },
    backdrop: backdrop("Cinematic Teal Cityscape at Dusk-3 (1).png", "68% 50%"),
  },
];
