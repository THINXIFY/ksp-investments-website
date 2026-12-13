/**
 * Team profiles for /team. The page reads everything from this file: edit, add, remove or reorder members here
 * without touching any layout component.
 *
 * STATUS: all six profiles below were approved by the company on 13 December 2026. A new or unconfirmed profile is
 * added with status "pending" and switched to "approved" once its appointment and email address are confirmed.
 *
 * Publication gate: pending profiles render in development (marked "Pending approval") but are withheld from
 * production builds, which show a neutral "profiles coming soon" notice instead. Set
 * NEXT_PUBLIC_SHOW_PLACEHOLDER_PROFILES=true only for a private review build, never for the live site.
 */

export type TeamCategory = "executive" | "management";
export type ProfileStatus = "pending" | "approved";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** Responsibility-focused summary, 25–35 words. No qualifications, employers, years, achievements or credentials. */
  description: string;
  email: string;
  category: TeamCategory;
  /** Display order within its category (1-based). */
  order: number;
  status: ProfileStatus;
}

export const TEAM: readonly TeamMember[] = [
  {
    id: "tumas-attard",
    name: "Tumas Attard",
    role: "Chief Executive Officer (CEO)",
    description:
      "Leads KSP Investments and sets its overall direction, guiding investment priorities, partnerships and executive decisions so that the company’s activities remain aligned with long-term commercial value and responsible business practice.",
    email: "tumas.attard@ksp-investments.com",
    category: "executive",
    order: 1,
    status: "approved",
  },
  {
    id: "aron-weinmann",
    name: "Aron Weinmann",
    role: "Finance Director",
    description:
      "Oversees the company’s financial direction, including planning, budgeting and reporting, and works with leadership to assess the financial implications of investment opportunities and to maintain sound financial discipline across the business.",
    email: "aron.weinmann@ksp-investments.com",
    category: "management",
    order: 1,
    status: "approved",
  },
  {
    id: "josef-stern",
    name: "Josef Stern",
    role: "Finance Manager",
    description:
      "Manages day-to-day financial operations, from accounts and cash flow to budgets and periodic reporting, providing accurate information that supports the Finance Director and informs decisions across the company’s investment activities.",
    email: "josef.stern@ksp-investments.com",
    category: "management",
    order: 2,
    status: "approved",
  },
  {
    id: "finn-harrison",
    name: "Finn Harrison",
    role: "Sales Manager",
    description:
      "Develops relationships with prospective clients and partners, leading early conversations and presenting the company’s investment focus clearly, so that each new opportunity is matched with the right areas of expertise.",
    email: "finn.harrison@ksp-investments.com",
    category: "management",
    order: 3,
    status: "approved",
  },
  {
    id: "james-bennett",
    name: "James Bennett",
    role: "Sales Manager",
    description:
      "Manages client enquiries from first contact through to follow-up, coordinating meetings, information and next steps so that prospective clients and partners receive a clear, responsive and well-organised experience.",
    email: "james.bennett@ksp-investments.com",
    category: "management",
    order: 4,
    status: "approved",
  },
  {
    id: "laura-marone",
    name: "Laura Marone",
    role: "Sales Manager",
    description:
      "Identifies new commercial opportunities and maintains ongoing relationships with existing contacts, sharing market feedback with leadership and helping to align sales activity with the company’s strategic and investment priorities.",
    email: "laura.marone@ksp-investments.com",
    category: "management",
    order: 5,
    status: "approved",
  },
];

/** Pending profiles are shown in development, or in a private review build that opts in. Never on the live site. */
export const SHOW_PENDING_PROFILES =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_PLACEHOLDER_PROFILES === "true";

export const isPending = (m: TeamMember) => m.status !== "approved";

/** Members of a category that may be displayed, in display order. */
export const membersOf = (category: TeamCategory): TeamMember[] =>
  TEAM.filter((m) => m.category === category && (SHOW_PENDING_PROFILES || !isPending(m))).sort((a, b) => a.order - b.order);
