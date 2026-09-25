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

export const TRACK_CATEGORIES: Record<Track, Category[]> = {
  "Data Analyst": [
    "SQL",
    "Excel",
    "Power BI",
    "Tableau",
    "Root Cause",
    "Statistics",
    "Probability",
    "Python",
    "Guesstimate",
  ],
  "Data Science": ["DSA", "ML", "Python", "Statistics", "Probability", "SQL"],
  "Product Management": ["Product", "Root Cause", "Guesstimate", "Statistics", "SQL"],
  // Business Analysis leads, because requirements, stakeholders and process
  // modelling are what actually separate this interview from a data analyst's.
  // SQL and Excel stay, because every BA loop tests them.
  "Business Analyst": [
    "Business Analysis",
    "SQL",
    "Excel",
    "Power BI",
    "Tableau",
    "Root Cause",
    "Statistics",
  ],
  // Assembled by the user from any of the above.
  Custom: [],
};

/**
 * One accent colour per track, over the same neutral base.
 *
 * Deliberately not a full repaint. Neutral surfaces with a single strategic
 * accent are what keep cognitive load down — piling on bold colour increases
 * decision fatigue, which is the opposite of what a study tool wants. Changing
 * `--primary` alone re-themes every button, link, meter, active nav item and
 * focus ring in the app, because they all already resolve through it.
 *
 * Values are HSL triples, matching the format in globals.css.
 */
export const TRACK_THEME: Record<Track, { primary: string; ring: string }> = {
  // Blue: the existing default, and the calmest of the focused hues.
  "Data Analyst": { primary: "217 91% 60%", ring: "217 91% 60%" },
  // Green: the other colour consistently tied to concentration.
  "Data Science": { primary: "160 74% 45%", ring: "160 74% 45%" },
  // Amber, used only as an accent so it energises without dominating.
  "Product Management": { primary: "38 92% 55%", ring: "38 92% 55%" },
  "Business Analyst": { primary: "265 85% 68%", ring: "265 85% 68%" },
  // Custom gets its own identity, since the whole point is that it is yours.
  Custom: { primary: "292 84% 65%", ring: "292 84% 65%" },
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
