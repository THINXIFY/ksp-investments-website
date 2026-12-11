/**
 * Single source for every public page's SEO copy. It feeds the Metadata API (titles, descriptions, canonicals,
 * Open Graph, Twitter), the XML sitemap and the JSON-LD structured data, so the three can never disagree.
 */
export const SITE_SLOGAN = "Investment Thinking. Commercial Insight.";
/** Short form of the company name, declared as an alternate name in structured data. */
export const SITE_ALT_NAME = "KSP";

export type PageKind = "WebPage" | "AboutPage" | "ContactPage";

export interface PageSeo {
  /** Canonical path (query-string variants such as ?sector= are all canonicalised to this). */
  path: string;
  /** Short label for the breadcrumb trail. */
  name: string;
  title: string;
  description: string;
  kind?: PageKind;
  /** ISO date the page content last changed (from git history); feeds the sitemap <lastmod>. Update when a page's content changes. */
  updated: string;
  /** Optional parent page for a three-level breadcrumb (e.g. Investments for a sector page). */
  parent?: { name: string; path: string };
}

export const PAGES = {
  home: {
    path: "/",
    name: "Home",
    title: "KSP Investments | Investment & Business Expertise, Malta",
    description:
      "KSP Investments is a Malta-registered company combining investment thinking, commercial insight and business expertise across industries and markets.",
    updated: "2026-12-10",
  },
  about: {
    path: "/about",
    name: "About",
    title: "About KSP Investments | Our Identity, Vision & Values",
    description:
      "About KSP Investments (Europe) Limited, registered in Malta: who we are, our vision and mission, our principles and how we approach opportunities.",
    kind: "AboutPage",
    updated: "2026-12-10",
  },
  investments: {
    path: "/investments",
    name: "Investments",
    title: "Investments | Sectors & Approach | KSP Investments",
    description:
      "The 16 sectors KSP Investments follows across four categories, from real assets and technology to industry and health, and how opportunities are assessed.",
    updated: "2026-12-10",
  },
  services: {
    path: "/services",
    name: "Services",
    title: "Services & Expertise | KSP Investments",
    description:
      "Nine areas of expertise in investment and capital, corporate strategy and growth, and intelligence and innovation, helping businesses navigate change.",
    updated: "2026-12-10",
  },
  team: {
    path: "/team",
    name: "Team",
    title: "Our Team | Leadership & Management | KSP Investments",
    description:
      "Meet the KSP Investments leadership and management team: investment thinking, strategic insight and complementary expertise focused on long-term value.",
    updated: "2026-12-10",
  },
  partnerships: {
    path: "/partnerships",
    name: "Partnerships",
    title: "Partnerships | KSP Investments",
    description:
      "Explore collaboration with KSP Investments: investment and capital, corporate and strategic, technology and innovation, and international partnerships.",
    updated: "2026-12-10",
  },
  contact: {
    path: "/contact",
    name: "Contact",
    title: "Contact KSP Investments | Enquiries & Partnerships",
    description:
      "Contact KSP Investments about investment opportunities, business expertise, partnerships or corporate information, by email or through our enquiry form.",
    kind: "ContactPage",
    updated: "2026-12-10",
  },
  impressum: {
    path: "/impressum",
    name: "Impressum",
    title: "Impressum | Corporate Information | KSP Investments",
    description:
      "Corporate information for KSP INVESTMENTS (EUROPE) LIMITED, an investment company registered in Malta (C 96886): legal identity, registration and contact.",
    updated: "2026-12-10",
  },
  privacy: {
    path: "/privacy-policy",
    name: "Privacy Policy",
    title: "Privacy Policy | KSP Investments",
    description:
      "How KSP Investments collects, uses and protects personal information submitted through this website, and the rights you have under the GDPR.",
    updated: "2026-12-10",
  },
  terms: {
    path: "/terms-and-conditions",
    name: "Terms & Conditions",
    title: "Terms & Conditions | KSP Investments",
    description:
      "The terms that apply when you visit and use the KSP Investments website, including permitted use, intellectual property and interactive tools.",
    updated: "2026-12-10",
  },
  navigator: {
    path: "/service-navigator",
    name: "Service Navigator",
    title: "Service Navigator | Find the Right Direction | KSP Investments",
    description:
      "Answer five short questions to find the areas of business expertise most relevant to your objectives, from investment and strategy to technology.",
    updated: "2026-12-10",
  },
  challenge: {
    path: "/investor-challenge",
    name: "Investor Challenge",
    title: "Investor Challenge | Think Like an Investor | KSP Investments",
    description:
      "Test your grasp of investment principles with five short questions on diversification, due diligence, liquidity and time horizons. Educational only.",
    updated: "2026-12-10",
  },
} as const satisfies Record<string, PageSeo>;

export const PAGE_LIST: readonly PageSeo[] = Object.values(PAGES);
