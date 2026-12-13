/**
 * Content for the /investments page (IP-02). It describes areas of interest and a way of working, not holdings,
 * results or credentials. Sector names, slugs and photographs come from investment-sectors.ts.
 */
import type { SectorGroupId } from "@/data/investment-sectors";

export interface Photo {
  src: string;
  alt: string;
  position: string;
}

const home = (file: string) => encodeURI(`/images/Investment Section home/${file}`);
const slider = (file: string) => encodeURI(`/images/slider/${file}`);

/* 01 Hero */
export const INV_HERO_IMAGE: Photo = {
  src: slider("Cinematic Teal Cityscape at Dusk-3 (1).jpg"),
  alt: "A waterfront financial district and glass towers at dusk",
  position: "62% 50%",
};

/* 02 Investment Focus */
export const FOCUS_AREAS: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Established Businesses",
    text: "Companies with proven models, steady operations and room for further development.",
    image: { src: "/images/svc-corporate.jpg", alt: "A team working around a meeting table, seen from above", position: "50% 50%" },
  },
  {
    title: "Emerging Industries",
    text: "Sectors shaped by new technologies, changing demand and developing markets.",
    image: { src: "/images/pillar-technology.jpg", alt: "A corridor of server racks in a modern data centre", position: "50% 50%" },
  },
  {
    title: "Strategic Assets",
    text: "Property, infrastructure and productive assets with lasting economic relevance.",
    image: { src: "/images/approach-architecture.jpg", alt: "Two modern buildings reflected in a still pool", position: "50% 55%" },
  },
];

/* 03 Investment Categories: page wording for the four shared sector groups. */
export const CATEGORIES: readonly { id: SectorGroupId; title: string; text: string; image: Photo }[] = [
  {
    id: "real-assets",
    title: "Real Assets & Infrastructure",
    text: "Physical assets, energy, logistics and maritime businesses.",
    image: { src: home("Dusk Reflections in the Corporate Plaza-1.jpg"), alt: "Glass office towers and a landscaped plaza at dusk", position: "65% 50%" },
  },
  {
    id: "technology",
    title: "Technology & Digital Innovation",
    text: "Digital businesses, intelligent systems and emerging technologies.",
    image: { src: home("Cinematic Server Room Corridor-2.jpg"), alt: "A long corridor of illuminated server racks", position: "50% 50%" },
  },
  {
    id: "industry",
    title: "Industry & Commercial Markets",
    text: "Productive industries, consumer businesses and commercial services.",
    image: { src: home("Automated Factory Robotic Assembly Line-5.jpg"), alt: "Robotic arms on an automated assembly line", position: "45% 50%" },
  },
  {
    id: "health",
    title: "Health & Sustainable Development",
    text: "Healthcare, agriculture and environmental solutions.",
    image: { src: home("Modern Laboratory Research Scene-3.jpg"), alt: "Researchers working in a modern laboratory", position: "55% 50%" },
  },
];

export const categoryTitle = (id: SectorGroupId) => CATEGORIES.find((c) => c.id === id)?.title ?? "";

/* 05 Investment Philosophy */
export const PRINCIPLES: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Business Understanding",
    text: "Looking closely at business models, assets and market fundamentals.",
    image: { src: "/images/ab-analysis.jpg", alt: "Hands reviewing printed analysis on a desk", position: "50% 50%" },
  },
  {
    title: "Informed Assessment",
    text: "Considering opportunities through research and commercial analysis.",
    image: { src: "/images/inv-overview-analysis.jpg", alt: "Two people reviewing a document with a pen and tablet", position: "50% 50%" },
  },
  {
    title: "Risk Awareness",
    text: "Recognising uncertainty, exposure and potential challenges.",
    image: { src: "/images/ab-governance.jpg", alt: "A boardroom overlooking a city skyline through tall windows", position: "50% 50%" },
  },
  {
    title: "Lasting Relevance",
    text: "Looking beyond immediate trends toward enduring business potential.",
    image: { src: "/images/home-about.webp", alt: "A faceted glass office building at dusk", position: "50% 40%" },
  },
];

/* 06 Evaluation Criteria */
export const CRITERIA: readonly { title: string; text: string }[] = [
  { title: "Business Strength", text: "Business model, competitive position and commercial fundamentals." },
  { title: "Market Potential", text: "Industry conditions, customer demand and development opportunities." },
  { title: "Financial Position", text: "Financial structure, capital requirements and economic viability." },
  { title: "Strategic Fit", text: "Alignment with business interests and broader objectives." },
  { title: "Risk & Governance", text: "Operational, financial, legal and governance considerations." },
  { title: "Future Readiness", text: "Adaptability, innovation and long-term commercial relevance." },
];

/* 08 Investment Approach */
export const STAGES: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Identify",
    text: "Explore relevant businesses, assets and markets.",
    image: { src: "/images/svc-globe-2.jpg", alt: "A desk globe showing Europe and the Mediterranean", position: "50% 50%" },
  },
  {
    title: "Analyse",
    text: "Examine commercial fundamentals and market conditions.",
    image: { src: "/images/ab-analysis.jpg", alt: "Hands reviewing printed analysis on a desk", position: "50% 40%" },
  },
  {
    title: "Investigate",
    text: "Review financial, operational and legal considerations.",
    image: { src: "/images/svc-ma.jpg", alt: "Three colleagues discussing documents at a meeting table", position: "50% 45%" },
  },
  {
    title: "Structure",
    text: "Consider participation models and commercial terms.",
    image: { src: "/images/svc-corporate.jpg", alt: "A team working around a meeting table, seen from above", position: "50% 50%" },
  },
  {
    title: "Review",
    text: "Assess developments and longer-term business relevance.",
    image: { src: "/images/team-hero.webp", alt: "An empty boardroom overlooking a harbour city at dusk", position: "50% 50%" },
  },
];
