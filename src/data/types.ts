export const CATEGORIES = [
  "DSA",
  "SQL",
  "Probability",
  "Statistics",
  "ML",
  "Python",
  "Guesstimate",
  // Projected from the Deep Dive library by `deep-dive-bank.ts`. These are the
  // hands-on tool skills a data analyst is actually tested on, and they belong
  // in the daily plan rather than only in a library you have to remember to open.
  "Excel",
  "Power BI",
  "Tableau",
  "Root Cause",
  "Product",
  // Business analysis is its own discipline, not a lighter data analyst:
  // requirements, stakeholders, process modelling and delivery.
  "Business Analysis",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Difficulty = "Easy" | "Medium" | "Hard";

/** Hard caps on how large each bank is allowed to grow. Enforced by the seeder. */
export const CATEGORY_CAPS: Record<Category, number> = {
  DSA: 300,
  SQL: 220, // full A-to-Z curriculum incl. the LeetCode SQL 50 topics
  Probability: 100,
  Statistics: 100,
  ML: 120, // ML + Python share the "ML/Python" daily slot
  Python: 120,
  Guesstimate: 50,
  Excel: 150,
  "Power BI": 120,
  Tableau: 100,
  "Root Cause": 80,
  Product: 150,
  "Business Analysis": 120,
};

/**
 * The two interview tracks this app prepares you for.
 *
 * Categories deliberately overlap: statistics, probability and Python are
 * genuinely tested in both, and pretending otherwise would understate progress
 * on whichever track you did not label them with.
 */
export const TRACKS = [
  "Data Analyst",
  "Data Science",
  "Product Management",
  "Business Analyst",
  "Custom",
] as const;
export type Track = (typeof TRACKS)[number];

/**
 * The topics in each track, MOST ASKED FIRST. The order is used: it decides the
 * order of the daily set and which topics get time first when the day is short.
 *
 * Where the orders come from (read December 2026). Shares are of job postings
 * naming the skill, which is the best public stand-in for how often it is asked;
 * nobody publishes a sound count of the interview questions themselves.
 *
 * - Data Analyst: SQL 72%, Python 53%, Power BI 40%, Tableau 40%, statistics
 *   38%, Excel 35% (InterviewStack, 2,585 postings). The rest are unmeasured.
 * - Data Science: Python 82%, machine learning 75%, SQL 61% (InterviewStack,
 *   5,460 postings). ML goes first because Interview Query's 2021 report on
 *   10,000 interview experiences puts it top, then coding, then statistics.
 * - Product Management: product sense and analytical thinking, which includes
 *   diagnosing a metric, each come up twice in Meta's loop (Aced, Product
 *   Alliance). Experimentation is in 17% of postings, SQL in 9% (InterviewStack,
 *   15,268 postings). Estimation's place is a judgement call.
 * - Business Analyst: business analysis 55%, Excel 26%, SQL 25%, Power BI or
 *   Tableau 16% (SimpleApply, 3,007 postings).
 */
export const TRACK_CATEGORIES: Record<Track, Category[]> = {
  "Data Analyst": [
    "SQL",
    "Python",
    "Power BI",
    "Tableau",
    "Statistics",
    "Excel",
    "Root Cause",
    "Probability",
    "Guesstimate",
  ],
  "Data Science": ["ML", "Python", "SQL", "Statistics", "DSA", "Probability"],
  "Product Management": ["Product", "Root Cause", "Guesstimate", "Statistics", "SQL"],
  "Business Analyst": [
    "Business Analysis",
    "Excel",
    "SQL",
    "Power BI",
    "Tableau",
    "Root Cause",
    "Statistics",
  ],
  // Assembled by the user from any of the above.
  Custom: [],
};

export const TRACK_BLURB: Record<Track, string> = {
  "Data Analyst": "SQL, spreadsheets and BI tools, plus the statistics behind them.",
  "Data Science": "Machine learning, statistics, Python and the algorithms round.",
  "Product Management": "Product sense, metrics, strategy, execution, AI products and go-to-market.",
  "Business Analyst": "Requirements, stakeholders, process modelling and delivery — plus SQL and Excel.",
  Custom: "Your own mix of topics, from any track.",
};

/** Canonical display order for categories across the UI. */
export const CATEGORY_ORDER: Category[] = [
  "Business Analysis",
  "SQL",
  "Excel",
  "Power BI",
  "Tableau",
  "Root Cause",
  "Product",
  "Statistics",
  "Probability",
  "Python",
  "Guesstimate",
  "DSA",
  "ML",
];

/** Displayed as a single slot on the dashboard. */
export const SLOT_GROUPS: Record<string, Category[]> = {
  DSA: ["DSA"],
  SQL: ["SQL"],
  "Probability/Statistics": ["Probability", "Statistics"],
  "ML/Python": ["ML", "Python"],
  Guesstimate: ["Guesstimate"],
  "Excel/BI": ["Excel", "Power BI", "Tableau"],
  "Root Cause": ["Root Cause"],
  "Business Analysis": ["Business Analysis"],
};

export type SeedTopic = {
  slug: string;
  name: string;
  category: Category;
  /** Interview importance of the topic itself, 0-100. */
  weight: number;
};

export type SeedCompany = {
  slug: string;
  name: string;
  bucket: "tech" | "product" | "consulting" | "finance" | "other";
};

export type SeedSource = {
  name: string;
  homepage?: string;
  kind: "roadmap" | "platform" | "book" | "article" | "company-report";
  notes?: string;
};

export type SeedQuestion = {
  id: string;
  category: Category;
  /** Topic slug — must exist in topics.ts */
  topic: string;
  pattern?: string;
  title: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  /** Source name — must exist in sources.ts */
  source?: string;
  sourceUrl?: string;
  sourceNote?: string;
  /** Company slugs — must exist in companies.ts */
  companyTags?: string[];
  /** 0-100: how often this shows up in real interviews. */
  frequencyScore: number;
  /** 0-100: how much reusable leverage the underlying pattern gives. */
  patternValue: number;
  /** 0-100: how much distinct concept surface it covers. */
  conceptCoverage?: number;
  concepts?: string[];
  prerequisites?: string[];
  skillsTested?: string[];
  /** Short ORIGINAL restatement. Never a verbatim copy of a copyrighted prompt. */
  prompt?: string;
  hint?: string;
  solution?: string;
  explanation?: string;
  framework?: string;
  assumptions?: string;
  industry?: string;
  year?: number;
  /**
   * Set only on questions projected from the Deep Dive library, and holds that
   * library item's id — so the question page can link back to the concepts and
   * citations behind it, and completing it can mark the library item read.
   */
  deepDiveId?: string;
};
