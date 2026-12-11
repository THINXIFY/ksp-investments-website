/**
 * Investor Challenge: five educational questions on general investment principles. Results are a quiz score only:
 * no personalised advice, suitability assessment or recommendation is given or implied.
 */
export interface ChallengeQuestion {
  id: string;
  /** Short topic label, shown in the results review. */
  topic: string;
  question: string;
  /** Exactly three options, labelled A, B, C in order. */
  options: readonly [string, string, string];
  /** Index (0-2) of the correct option. */
  correct: 0 | 1 | 2;
  explanation: string;
  /** One short educational takeaway shown beneath the explanation. */
  takeaway: string;
}

export const QUESTIONS: readonly ChallengeQuestion[] = [
  {
    id: "diversification",
    topic: "Diversification",
    question: "What is the main purpose of diversification?",
    options: ["To guarantee a higher overall return", "To limit the impact of any single investment", "To remove investment risk entirely"],
    correct: 1,
    explanation: "Spreading capital across different assets, sectors or regions reduces concentration risk, so one poor outcome has less effect on the whole. It does not remove risk or guarantee returns.",
    takeaway: "Spread exposure; no structure removes risk altogether.",
  },
  {
    id: "balance-sheet",
    topic: "Financial statements",
    question: "Which statement shows what a company owns and owes at a point in time?",
    options: ["The balance sheet", "The income statement", "The cash-flow statement"],
    correct: 0,
    explanation: "The balance sheet lists assets, liabilities and equity on a specific date. The income statement covers performance over a period, and the cash-flow statement tracks how cash moves in and out.",
    takeaway: "Read the three statements together, not in isolation.",
  },
  {
    id: "due-diligence",
    topic: "Due diligence",
    question: "What is the purpose of due diligence before an investment?",
    options: ["To confirm the investment will be profitable", "To review the facts and identify the risks", "To agree the final price with the seller"],
    correct: 1,
    explanation: "Due diligence is a structured review of financial, legal and commercial information. It tests assumptions and identifies risks so a decision is better informed; it cannot confirm a future result.",
    takeaway: "Evidence first, conviction second.",
  },
  {
    id: "liquidity",
    topic: "Liquidity",
    question: "In investing, what does liquidity describe?",
    options: ["How quickly an asset can be sold at a fair price", "How much an asset is expected to grow", "How much income an asset pays each year"],
    correct: 0,
    explanation: "Liquidity describes how easily an asset can be bought or sold without significantly affecting its price. Listed shares are usually more liquid than property or private businesses.",
    takeaway: "Match liquidity to when the capital may be needed.",
  },
  {
    id: "time-horizon",
    topic: "Time horizon",
    question: "What is an investment time horizon?",
    options: ["The time an investment takes to break even", "How long capital is expected to stay invested", "The length of a company’s financial year"],
    correct: 1,
    explanation: "The time horizon is the period an investor expects to hold an investment before needing the capital. It shapes which risks and how much short-term volatility it may be reasonable to accept.",
    takeaway: "A longer horizon changes which risks matter most.",
  },
];

export const TOTAL = QUESTIONS.length;

export interface Level {
  id: "starting" | "foundations" | "command";
  name: string;
  message: string;
}

/** Descriptive quiz bands only: they are not qualifications or investor classifications. */
export const LEVELS: readonly Level[] = [
  { id: "starting", name: "Getting Started", message: "A good place to begin. The explanations below cover each principle in a few lines." },
  { id: "foundations", name: "Solid Foundations", message: "You know several core principles well. Review the explanations below to fill the gaps." },
  { id: "command", name: "Strong Command", message: "A clear grasp of all five principles. The notes below summarise each one." },
];

/** 0-2 Getting Started, 3-4 Solid Foundations, 5 Strong Command. */
export function levelFor(score: number): Level {
  if (score >= 5) return LEVELS[2];
  if (score >= 3) return LEVELS[1];
  return LEVELS[0];
}

/** Picked option index per question (undefined = unanswered). Each question counts at most once. */
export type Picks = readonly (number | undefined)[];

export function scoreOf(picks: Picks): number {
  return QUESTIONS.reduce((n, q, i) => n + (picks[i] === q.correct ? 1 : 0), 0);
}
