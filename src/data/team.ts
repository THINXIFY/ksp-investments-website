/**
 * Team profiles for /team. The page reads everything from this file: edit, add, remove or reorder members here
 * without touching any layout component.
 *
 * IMPORTANT: every profile below is a fictional development placeholder (status "placeholder"). The names and emails
 * (non-deliverable example.com addresses) are stand-ins, not company officers. Profiles are shown without photographs. Replace each
 * profile with approved details and set its status to "approved" before launch.
 *
 * Publication gate: placeholder profiles render in development (marked "Placeholder profile") but are withheld from
 * production builds, which show a neutral "profiles coming soon" notice instead. Set
 * NEXT_PUBLIC_SHOW_PLACEHOLDER_PROFILES=true only for a private review build, never for the live site.
 */

export type TeamCategory = "executive" | "management";
export type ProfileStatus = "placeholder" | "approved";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** Responsibility-focused summary, 30–45 words. No qualifications, employers, years, achievements or credentials. */
  description: string;
  email: string;
  category: TeamCategory;
  /** Display order within its category (1-based). */
  order: number;
  status: ProfileStatus;
}

export const TEAM: readonly TeamMember[] = [
  {
    id: "ceo",
    name: "Jordan Example",
    role: "Chief Executive Officer (CEO)",
    description:
      "Responsible for setting the company’s overall direction and investment priorities, leading the executive team and ensuring that strategy, partnerships and day-to-day decisions remain aligned with long-term commercial value and responsible business practice.",
    email: "jordan.example@example.com",
    category: "executive",
    order: 1,
    status: "placeholder",
  },
  {
    id: "managing-director",
    name: "Morgan Sample",
    role: "Managing Director",
    description:
      "Oversees day-to-day operations and the delivery of company initiatives, coordinating teams, resources and processes so that investment, advisory and partnership activities are carried out efficiently, consistently and in line with agreed strategic objectives.",
    email: "morgan.sample@example.com",
    category: "executive",
    order: 2,
    status: "placeholder",
  },
  {
    id: "cfo",
    name: "Avery Example",
    role: "Chief Financial Officer (CFO)",
    description:
      "Oversees financial planning, budgeting and reporting, supporting sound resource allocation and financial discipline across the business while working with leadership to assess the financial implications of investment opportunities and strategic decisions.",
    email: "avery.example@example.com",
    category: "management",
    order: 1,
    status: "placeholder",
  },
  {
    id: "cio",
    name: "Riley Sample",
    role: "Chief Investment Officer (CIO)",
    description:
      "Leads the evaluation and structuring of investment opportunities, defining assessment criteria, coordinating due diligence and guiding portfolio decisions so that every investment reflects the company’s priorities, risk appetite and long-term commercial objectives.",
    email: "riley.sample@example.com",
    category: "management",
    order: 2,
    status: "placeholder",
  },
  {
    id: "investment-partner",
    name: "Casey Example",
    role: "Investment Partner",
    description:
      "Works closely with leadership to identify, assess and develop investment opportunities across selected sectors, maintaining relationships with potential partners and contributing commercial insight to investment discussions and ongoing portfolio development.",
    email: "casey.example@example.com",
    category: "management",
    order: 3,
    status: "placeholder",
  },
  {
    id: "corporate-strategy",
    name: "Quinn Sample",
    role: "Director of Corporate Strategy",
    description:
      "Shapes the company’s strategic planning by reviewing markets, priorities and growth options, then translating long-term objectives into practical initiatives that guide investment, partnership and organisational decisions across the wider business.",
    email: "quinn.sample@example.com",
    category: "management",
    order: 4,
    status: "placeholder",
  },
  {
    id: "business-development",
    name: "Rowan Example",
    role: "Head of Business Development",
    description:
      "Identifies and develops new business opportunities and relationships, coordinating initial conversations with prospective partners and clients and helping to align commercial opportunities with the company’s investment focus and areas of expertise.",
    email: "rowan.example@example.com",
    category: "management",
    order: 5,
    status: "placeholder",
  },
  {
    id: "research-risk",
    name: "Elliot Sample",
    role: "Head of Research & Risk Management",
    description:
      "Leads market and sector research and oversees the identification and assessment of risks, providing structured analysis that supports informed investment decisions, responsible governance and the ongoing review of opportunities and existing commitments.",
    email: "elliot.sample@example.com",
    category: "management",
    order: 6,
    status: "placeholder",
  },
  {
    id: "international-partnerships",
    name: "Harper Example",
    role: "Director of International Partnerships",
    description:
      "Develops and maintains relationships with partners across international markets, coordinating collaboration opportunities, cross-border initiatives and partner communication, and ensuring each relationship supports the company’s commercial objectives and long-term partnership approach.",
    email: "harper.example@example.com",
    category: "management",
    order: 7,
    status: "placeholder",
  },
  {
    id: "technology-innovation",
    name: "Sasha Sample",
    role: "Head of Technology & Innovation",
    description:
      "Leads the company’s technology strategy and digital capabilities, evaluating innovative solutions, overseeing internal systems and supporting the assessment of technology-driven opportunities across investment, advisory and partnership activities, with security and reliability in focus.",
    email: "sasha.sample@example.com",
    category: "management",
    order: 8,
    status: "placeholder",
  },
];

/** Placeholders are shown in development, or in a private review build that opts in. Never on the live site. */
export const SHOW_PLACEHOLDER_PROFILES =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_PLACEHOLDER_PROFILES === "true";

export const isPlaceholder = (m: TeamMember) => m.status !== "approved";

/** Members of a category that may be displayed, in display order. */
export const membersOf = (category: TeamCategory): TeamMember[] =>
  TEAM.filter((m) => m.category === category && (SHOW_PLACEHOLDER_PROFILES || !isPlaceholder(m))).sort((a, b) => a.order - b.order);
