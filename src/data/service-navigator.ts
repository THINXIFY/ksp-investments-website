import { SERVICE_AREAS, type ServiceArea } from "./services";

/**
 * Service Navigator: questions, options and a transparent, deterministic matching engine.
 *
 * No AI, no network, no randomness: every option adds fixed points to areas of expertise (see SCORES), the highest
 * total is the primary suggestion and the next two (with a meaningful score) are complementary. Ties are broken by
 * PRIORITY. Only areas listed on the Services page are suggested, described as informational areas to explore: nothing
 * here implies funding, returns, third-party asset management, authorisation or regulated services. The company's own
 * asset management is never suggested, because it is not offered to third parties.
 */

export type StepId = "objective" | "profile" | "sector" | "support" | "next";

export interface NavOption {
  id: string;
  label: string;
  /** One short line under the label. */
  description: string;
  /** Short phrase used in the personalised sentence ("looking to ..."), lower-case. */
  phrase: string;
}

export interface NavQuestion {
  id: StepId;
  /** Short label for the progress indicator. */
  short: string;
  question: string;
  hint: string;
  options: readonly NavOption[];
}

export const QUESTIONS: readonly NavQuestion[] = [
  {
    id: "objective",
    short: "Objective",
    question: "What is your main business objective?",
    hint: "Choose the aim closest to what you have in mind.",
    options: [
      { id: "invest", label: "Explore investment opportunities", description: "Assess opportunities, capital and ownership options.", phrase: "explore investment opportunities" },
      { id: "assets", label: "Review existing assets", description: "Reassess performance, positioning or structure.", phrase: "review existing assets" },
      { id: "venture", label: "Develop a business venture", description: "Shape a new venture, model or growth plan.", phrase: "develop a business venture" },
      { id: "realestate", label: "Explore real estate", description: "Consider property opportunities and markets.", phrase: "explore real estate opportunities" },
      { id: "advice", label: "Set a clearer strategy", description: "Clarify direction, priorities and positioning.", phrase: "set a clearer business strategy" },
    ],
  },
  {
    id: "profile",
    short: "Profile",
    question: "Which best describes you?",
    hint: "This helps frame the conversation.",
    options: [
      { id: "individual", label: "Private investor", description: "Investing in a personal capacity.", phrase: "a private investor" },
      { id: "owner", label: "Business owner or founder", description: "Leading or building your own business.", phrase: "a business owner or founder" },
      { id: "company", label: "Company or institution", description: "Representing an established organisation.", phrase: "a company or institution" },
      { id: "assetowner", label: "Asset owner", description: "Holding property or other business assets.", phrase: "an asset owner" },
    ],
  },
  {
    id: "sector",
    short: "Sector",
    question: "Which sector is most relevant?",
    hint: "Pick the area you would like to start with.",
    options: [
      { id: "tech", label: "Technology & AI", description: "Digital businesses and emerging technology.", phrase: "technology and AI" },
      { id: "realestate", label: "Real estate", description: "Residential, commercial and mixed-use property.", phrase: "real estate" },
      { id: "energy", label: "Energy & sustainability", description: "Renewables, efficiency and transition.", phrase: "energy and sustainability" },
      { id: "diversified", label: "Diversified industries", description: "Several sectors or a broader mix.", phrase: "diversified industries" },
      { id: "exploring", label: "Still exploring", description: "No single sector in mind yet.", phrase: "a range of sectors" },
    ],
  },
  {
    id: "support",
    short: "Support",
    question: "What kind of input would help most?",
    hint: "Select the type of support you are looking for.",
    options: [
      { id: "strategy", label: "Strategic guidance", description: "Direction, priorities and options.", phrase: "strategic guidance" },
      { id: "evaluation", label: "Opportunity evaluation", description: "Analysis of an opportunity or venture.", phrase: "evaluation of an opportunity or venture" },
      { id: "oversight", label: "Market and risk insight", description: "Research, valuation and risk factors.", phrase: "market and risk insight" },
      { id: "partnership", label: "Partnerships and growth", description: "Relationships, markets and collaboration.", phrase: "partnerships and business development" },
    ],
  },
  {
    id: "next",
    short: "Next step",
    question: "What would you like to do next?",
    hint: "Your suggestions will reflect this choice.",
    options: [
      { id: "understand", label: "Learn more first", description: "Read about the relevant areas.", phrase: "learn more about the relevant areas" },
      { id: "discuss", label: "Discuss an opportunity", description: "Talk through something specific.", phrase: "discuss a specific opportunity" },
      { id: "consult", label: "Start a conversation", description: "Arrange an initial discussion.", phrase: "start a conversation" },
      { id: "partner", label: "Explore a partnership", description: "Consider working together.", phrase: "explore a potential partnership" },
    ],
  },
];

export type Answers = Partial<Record<StepId, string>>;

export const isComplete = (a: Answers): a is Record<StepId, string> => QUESTIONS.every((q) => validOption(q.id, a[q.id]));

export function validOption(step: StepId, id: unknown): id is string {
  const q = QUESTIONS.find((x) => x.id === step);
  return typeof id === "string" && !!q && q.options.some((o) => o.id === id);
}

export const optionOf = (step: StepId, id: string | undefined): NavOption | undefined =>
  QUESTIONS.find((q) => q.id === step)?.options.find((o) => o.id === id);

/* ----------------------------------------------------------------------------------------------------------------
 * Scoring. Keys are short aliases of the real service slugs.
 * ------------------------------------------------------------------------------------------------------------- */
type Key = "investment" | "mna" | "consulting" | "partnerships" | "research" | "technology" | "venture" | "realestate";

export const SLUG: Record<Key, string> = {
  investment: "investment-capital-strategy",
  mna: "mergers-acquisitions",
  consulting: "strategic-consulting",
  partnerships: "global-partnerships",
  research: "research-risk-valuation",
  technology: "technology-advisory",
  venture: "venture-strategy",
  realestate: "real-estate-strategy",
};

/** Tie-break order (earlier wins). */
const PRIORITY: readonly Key[] = ["investment", "consulting", "realestate", "venture", "research", "partnerships", "mna", "technology"];

type Table = Record<string, Partial<Record<Key, number>>>;

const SCORES: Record<StepId, Table> = {
  objective: {
    invest: { investment: 6, research: 3, mna: 2, partnerships: 1 },
    assets: { investment: 5, research: 4, realestate: 2 },
    venture: { venture: 7, consulting: 2, partnerships: 2, technology: 1 },
    realestate: { realestate: 8, research: 2, investment: 2 },
    advice: { consulting: 7, investment: 2, mna: 1, research: 1 },
  },
  profile: {
    individual: { investment: 1, research: 1 },
    owner: { venture: 1, consulting: 1, mna: 1 },
    company: { consulting: 1, mna: 1, partnerships: 1 },
    assetowner: { research: 1, investment: 1, realestate: 1 },
  },
  sector: {
    tech: { technology: 4, venture: 1 },
    realestate: { realestate: 4, research: 1 },
    energy: { investment: 2, research: 2, partnerships: 1 },
    diversified: { investment: 2, research: 1, partnerships: 1 },
    exploring: { consulting: 1, investment: 1 },
  },
  support: {
    strategy: { consulting: 3, investment: 2 },
    evaluation: { research: 4, mna: 1, venture: 1 },
    oversight: { research: 4, investment: 1 },
    partnership: { partnerships: 4, mna: 1 },
  },
  next: {
    understand: {},
    discuss: {},
    consult: {},
    partner: { partnerships: 2 },
  },
};

/** A service must score at least this much to be offered as a complementary suggestion. */
const COMPLEMENT_MIN = 3;

export interface ScoreRow {
  key: Key;
  slug: string;
  score: number;
}

export function scoreServices(a: Answers): ScoreRow[] {
  const total = Object.fromEntries(PRIORITY.map((k) => [k, 0])) as Record<Key, number>;
  for (const q of QUESTIONS) {
    const id = a[q.id];
    if (!validOption(q.id, id)) continue;
    for (const [k, v] of Object.entries(SCORES[q.id][id] ?? {})) total[k as Key] += v ?? 0;
  }
  return PRIORITY.map((k) => ({ key: k, slug: SLUG[k], score: total[k] })).sort(
    (x, y) => y.score - x.score || PRIORITY.indexOf(x.key) - PRIORITY.indexOf(y.key),
  );
}

/* ----------------------------------------------------------------------------------------------------------------
 * Wording. Each FIT sentence explains, in neutral terms, what an area covers; whyText ties it to the visitor's answers.
 * ------------------------------------------------------------------------------------------------------------- */
const FIT: Record<Key, string> = {
  investment: "Investment and capital strategy looks at opportunities, capital allocation and ownership structures with a long-term view.",
  mna: "Mergers and acquisitions work considers ownership transitions and potential combinations through careful transaction analysis.",
  consulting: "Strategic consulting explores commercial strategy, positioning and transformation to set a clear direction.",
  partnerships: "Global partnerships focus on strategic relationships and cross-border opportunities that open new markets.",
  research: "Research, risk and valuation bring market intelligence and structured analysis, so decisions rest on solid fundamentals.",
  technology: "Technology and innovation advisory considers how AI, digital systems and emerging technology can support competitiveness.",
  venture: "Venture strategy evaluates emerging businesses, business models and growth plans.",
  realestate: "Real estate strategy examines property opportunities, investment structures and market fundamentals.",
};

export interface Recommendation {
  service: ServiceArea;
  key: Key;
  score: number;
  /** One personalised sentence. */
  why: string;
}

export interface NextStep {
  label: string;
  description: string;
  href: string;
}

export interface Result {
  primary: Recommendation;
  complementary: Recommendation[];
  steps: NextStep[];
  /** Chips summarising the visitor's choices. */
  summary: { label: string; value: string }[];
  consultationHref: string;
}

const serviceBySlug = (slug: string) => SERVICE_AREAS.find((s) => s.slug === slug) as ServiceArea;

export const serviceHref = (slug: string) => `/services?service=${slug}#services-list`;

function whyText(key: Key, a: Record<StepId, string>, primary: boolean): string {
  const obj = optionOf("objective", a.objective)!.phrase;
  const sector = a.sector === "exploring" ? "" : ` with an interest in ${optionOf("sector", a.sector)!.phrase}`;
  const support = optionOf("support", a.support)!.phrase;
  const lead = primary
    ? `You are ${optionOf("profile", a.profile)!.phrase} looking to ${obj}${sector}, and seeking ${support}. `
    : `A useful complement to your aim to ${obj}. `;
  return `${lead}${FIT[key]}`;
}

/** Enquiry type to preselect in the contact form for a given answer set. */
function enquiryType(a: Record<StepId, string>): "investment" | "partnership" | "services" {
  if (a.next === "partner" || a.support === "partnership") return "partnership";
  if (a.objective === "invest" || a.objective === "realestate" || a.next === "discuss") return "investment";
  return "services";
}

/** Compact, validated encoding of the answers for `/contact?nav=`: five option ids joined by "." in question order. */
export const encodeAnswers = (a: Record<StepId, string>) => QUESTIONS.map((q) => a[q.id]).join(".");

export function decodeAnswers(raw: string | null | undefined): Record<StepId, string> | null {
  if (!raw || raw.length > 120) return null;
  const parts = raw.split(".");
  if (parts.length !== QUESTIONS.length) return null;
  const out = {} as Record<StepId, string>;
  for (let i = 0; i < QUESTIONS.length; i++) {
    if (!validOption(QUESTIONS[i].id, parts[i])) return null;
    out[QUESTIONS[i].id] = parts[i];
  }
  return out;
}

export function consultationHref(slug: string, a: Record<StepId, string>): string {
  const q = new URLSearchParams({ type: enquiryType(a), service: slug, nav: encodeAnswers(a) });
  return `/contact?${q.toString()}#enquiry-form`;
}

const NEXT_STEPS: Record<string, NextStep> = {
  understand: { label: "Browse all areas of expertise", description: "See every area side by side.", href: "/services#services-list" },
  discuss: { label: "How opportunities are assessed", description: "A clear view of the evaluation process.", href: "/investments#approach" },
  consult: { label: "Meet the team", description: "The people behind the business.", href: "/team" },
  partner: { label: "Explore partnerships", description: "How collaboration can work in practice.", href: "/partnerships" },
};

export function recommend(a: Answers): Result | null {
  if (!isComplete(a)) return null;
  const ranked = scoreServices(a);
  const [first, ...rest] = ranked;
  const comps = rest.filter((r) => r.score >= COMPLEMENT_MIN).slice(0, 2);
  const build = (r: ScoreRow, primary: boolean): Recommendation => ({ service: serviceBySlug(r.slug), key: r.key, score: r.score, why: whyText(r.key, a, primary) });
  const primary = build(first, true);
  return {
    primary,
    complementary: comps.map((r) => build(r, false)),
    steps: [NEXT_STEPS[a.next]],
    summary: QUESTIONS.map((q) => ({ label: q.short, value: optionOf(q.id, a[q.id])!.label })),
    consultationHref: consultationHref(primary.service.slug, a),
  };
}

/** Pre-written subject and message for the contact form, built only from validated service and answer ids. */
export function consultationDraft(slug: string | null | undefined, a: Record<StepId, string> | null): { subject: string; message: string; service: string } | null {
  const service = SERVICE_AREAS.find((s) => s.slug === slug);
  if (!service) return null;
  const lines = [`I would like to discuss: ${service.title}.`];
  if (a) {
    lines.push("", "From the Service Navigator:");
    for (const q of QUESTIONS) lines.push(`- ${q.short}: ${optionOf(q.id, a[q.id])!.label}`);
  }
  lines.push("", "Further context:", "");
  return { subject: `Service consultation: ${service.title}`, message: lines.join("\n"), service: service.title };
}
