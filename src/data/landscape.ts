import { sectorLink } from "@/data/navigation";

export type LandscapeArt = "real-estate" | "ai" | "health" | "energy" | "industry" | "logistics" | "agriculture";

export interface LandscapeTheme {
  n: string;
  title: string;
  /** Compact label for collapsed panels. */
  short: string;
  description: string;
  art: LandscapeArt;
  /** Existing deep link into the Investments directory (sector slug from investment-sectors.ts). */
  href: string;
  /** Photograph (public/images/Investment Section home). Without one, the procedural `art` is shown instead. */
  image?: { src: string; alt: string; position: string };
}

/** Files keep the names they were supplied with; the folder and names contain spaces, so they are URL-encoded. */
const photo = (file: string, alt: string, position: string) => ({ src: encodeURI(`/images/Investment Section home/${file}`), alt, position });

/**
 * Homepage "Investment Landscape" (HP-01). Seven provisional themes of interest; they describe where the company
 * looks for opportunities, NOT holdings or transactions. Each links to the closest existing sector deep link.
 */
export const LANDSCAPE: readonly LandscapeTheme[] = [
  {
    n: "01",
    title: "Real Estate & Property",
    short: "Real Estate",
    description: "Exploring residential, commercial and property development opportunities.",
    art: "real-estate",
    image: photo("Dusk Reflections in the Corporate Plaza-1.jpg", "Glass office towers and a landscaped plaza at dusk", "68% 50%"),
    href: sectorLink("real-estate-property"),
  },
  {
    n: "02",
    title: "AI & Digital Technology",
    short: "AI & Digital",
    description: "Exploring intelligent technologies, digital infrastructure and innovative business solutions.",
    art: "ai",
    image: photo("Cinematic Server Room Corridor-2.jpg", "A corridor between rows of server racks in a data centre", "48% 50%"),
    href: sectorLink("artificial-intelligence"),
  },
  {
    n: "03",
    title: "Healthcare & Life Sciences",
    short: "Healthcare",
    description: "Exploring medical advances, healthcare businesses and scientific innovation.",
    art: "health",
    image: photo("Modern Laboratory Research Scene-3.jpg", "Researchers at work in a modern laboratory beside a microscope", "64% 45%"),
    href: sectorLink("healthcare-life-sciences"),
  },
  {
    n: "04",
    title: "Energy & Infrastructure",
    short: "Energy",
    description: "Considering energy systems, essential infrastructure and sustainable development.",
    art: "energy",
    image: photo("Renewable Energy at Dusk-4.jpg", "Wind turbines above a field of solar panels at dusk", "70% 50%"),
    href: sectorLink("energy-renewable-power"),
  },
  {
    n: "05",
    title: "Industry & Manufacturing",
    short: "Industry",
    description: "Exploring industrial capabilities, advanced production and manufacturing businesses.",
    art: "industry",
    image: photo("Automated Factory Robotic Assembly Line-5.jpg", "A robotic arm on an automated factory assembly line", "70% 45%"),
    href: sectorLink("industrial-manufacturing"),
  },
  {
    n: "06",
    title: "Logistics & Mobility",
    short: "Logistics",
    description: "Considering transportation, distribution networks and modern mobility solutions.",
    art: "logistics",
    image: photo("Dusk at the Container Port-6.jpg", "Container cranes and a cargo ship at a port at dusk", "76% 50%"),
    href: sectorLink("logistics-supply-chain"),
  },
  {
    n: "07",
    title: "Agriculture & Sustainability",
    short: "Agriculture",
    description: "Exploring agricultural businesses, resource efficiency and sustainable production.",
    art: "agriculture",
    image: { src: "/images/agri-photo-home.jpg", alt: "Growers harvesting fresh lettuce in a modern greenhouse", position: "35% 45%" },
    href: sectorLink("agriculture-agribusiness"),
  },
];
