/**
 * Content for the /services page (IP-04). Service names, slugs and preview photographs come from services.ts (shared
 * with the header, footer and homepage); descriptions here are rewritten for this page. No service has its own page
 * yet (IP-05), so service links lead to the most relevant enquiry type.
 */
import type { EnquiryId } from "@/data/contact";

export interface Photo {
  src: string;
  alt: string;
  position: string;
}

const slider = (file: string) => encodeURI(`/images/slider/${file}`);
const home = (file: string) => encodeURI(`/images/Investment Section home/${file}`);
export const enquiryHref = (type: EnquiryId) => `/contact?type=${type}#enquiry-form`;

/* 01 Hero */
export const SV_HERO_IMAGE: Photo = {
  src: slider("Modern Office Complex at Golden Hour-2.jpg"),
  alt: "A modern office building and landscaped forecourt at golden hour",
  position: "68% 50%",
};

/* 02 Our Expertise */
export const EXPERTISE: readonly { title: string; text: string; image: Photo }[] = [
  {
    title: "Capital",
    text: "Investment thinking applied to capital requirements, ownership models and the structure of commercial opportunities.",
    image: { src: "/images/hero-bg.webp", alt: "Glass office towers rising above a city", position: "50% 45%" },
  },
  {
    title: "Strategy",
    text: "Corporate direction, growth priorities and market positioning, considered together rather than in isolation.",
    image: { src: slider("Waterfront Strategy Meeting in Valletta-3.jpg"), alt: "Colleagues in discussion around a boardroom table overlooking Valletta", position: "55% 45%" },
  },
  {
    title: "Intelligence",
    text: "Research, analysis and risk awareness that turn information into a clearer basis for decisions.",
    image: { src: "/images/inv-overview-analysis.jpg", alt: "Two people reviewing a document with a pen and tablet", position: "50% 50%" },
  },
];

/* 03 Integrated Business Expertise */
export interface ServiceCategory {
  id: string;
  title: string;
  services: readonly { slug: string; text: string; enquiry: EnquiryId }[];
}

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = [
  {
    id: "investment-capital",
    title: "Investment & Capital",
    services: [
      { slug: "investment-capital-strategy", text: "Assessing opportunities, capital needs and investment structures to support sound financial decisions.", enquiry: "investment" },
      { slug: "proprietary-asset-management", text: "Managing proprietary assets with careful attention to performance, risk and long-term value.", enquiry: "investment" },
      { slug: "real-estate-strategy", text: "Evaluating property opportunities, locations and development potential across residential and commercial markets.", enquiry: "investment" },
    ],
  },
  {
    id: "strategy-growth",
    title: "Corporate Strategy & Growth",
    services: [
      { slug: "mergers-acquisitions", text: "Examining acquisitions, ownership changes and transactions through commercial and financial analysis.", enquiry: "investment" },
      { slug: "strategic-consulting", text: "Helping businesses clarify direction, priorities and positioning for the next stage of growth.", enquiry: "services" },
      { slug: "global-partnerships", text: "Identifying partners, markets and collaborations that open new commercial possibilities.", enquiry: "partnership" },
      { slug: "venture-strategy", text: "Shaping early-stage ideas into structured ventures with clear plans and priorities.", enquiry: "partnership" },
    ],
  },
  {
    id: "intelligence-innovation",
    title: "Intelligence & Innovation",
    services: [
      { slug: "research-risk-valuation", text: "Market research, risk analysis and valuation work that give decisions a reliable foundation.", enquiry: "services" },
      { slug: "technology-advisory", text: "Exploring technologies, digital change and innovation that strengthen competitiveness.", enquiry: "services" },
    ],
  },
];

/* 04 Business Challenges */
export const CHALLENGES: readonly { title: string; text: string; services: readonly string[]; image: Photo }[] = [
  {
    title: "Exploring Investment Opportunities",
    text: "Understanding whether an opportunity fits, how it could be structured and which risks deserve closer attention.",
    services: ["investment-capital-strategy", "research-risk-valuation", "real-estate-strategy"],
    image: { src: home("Dusk Reflections in the Corporate Plaza-1.jpg"), alt: "Glass office towers and a landscaped plaza at dusk", position: "65% 50%" },
  },
  {
    title: "Expanding Into New Markets",
    text: "Assessing new regions or customer groups, and finding the partners and positioning that make entry practical.",
    services: ["global-partnerships", "strategic-consulting"],
    image: { src: "/images/svc-globe-2.jpg", alt: "A desk globe showing Europe and the Mediterranean", position: "50% 50%" },
  },
  {
    title: "Navigating Corporate Change",
    text: "Considering acquisitions, restructuring or new ownership with a clear view of value, risk and next steps.",
    services: ["mergers-acquisitions", "strategic-consulting", "research-risk-valuation"],
    image: { src: "/images/ab-governance.jpg", alt: "A boardroom overlooking a city skyline through tall windows", position: "50% 50%" },
  },
  {
    title: "Building Future-Ready Businesses",
    text: "Developing ventures and adopting technology in ways that strengthen long-term relevance.",
    services: ["venture-strategy", "technology-advisory"],
    image: { src: home("Cinematic Server Room Corridor-2.jpg"), alt: "A long corridor of illuminated server racks", position: "50% 50%" },
  },
];

/* 06 Who We Work With */
export const AUDIENCES: readonly { title: string; text: string; cta: { label: string; href: string }; image: Photo }[] = [
  {
    title: "Businesses & Corporate Groups",
    text: "Established organisations reviewing strategy, considering transactions or preparing for their next stage of growth.",
    cta: { label: "Discuss Your Objectives", href: enquiryHref("services") },
    image: { src: "/images/partners-hero-boardroom.webp", alt: "A bright boardroom with a long table and white chairs", position: "50% 50%" },
  },
  {
    title: "Entrepreneurs & Growing Companies",
    text: "Founders and growing teams shaping ventures, exploring partners and building a clearer path forward.",
    cta: { label: "Find Your Service", href: "/service-navigator" },
    image: { src: "/images/svc-venture.jpg", alt: "A team of professionals discussing plans around a table with laptops", position: "50% 40%" },
  },
  {
    title: "Investors & Strategic Partners",
    text: "Investors and organisations interested in shared opportunities, co-investment or long-term collaboration.",
    cta: { label: "Explore Partnerships", href: "/partnerships" },
    image: { src: slider("Executive Desk Overlooking Malta Harbor-2.jpg"), alt: "An executive desk overlooking the Valletta harbour", position: "60% 40%" },
  },
];

/* 07 Our Approach */
export const SV_STAGES: readonly { title: string; text: string; image: Photo }[] = [
  { title: "Understand", text: "Clarify business objectives, priorities and commercial context.", image: { src: "/images/svc-ma.jpg", alt: "Three colleagues discussing documents at a meeting table", position: "50% 45%" } },
  { title: "Evaluate", text: "Explore relevant opportunities, challenges and market considerations.", image: { src: "/images/ab-analysis.jpg", alt: "Hands reviewing printed analysis on a desk", position: "50% 45%" } },
  { title: "Develop", text: "Identify strategic options and establish a considered direction.", image: { src: "/images/svc-corporate.jpg", alt: "A team working around a meeting table, seen from above", position: "50% 50%" } },
  { title: "Advance", text: "Define practical next steps and potential collaboration.", image: { src: slider("Sunrise Over the Modern Skyline-1.jpg"), alt: "A glass tower and city skyline at sunrise", position: "70% 55%" } },
];
