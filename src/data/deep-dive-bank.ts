/**
 * Projects Deep Dive DATA-domain questions into Daily Practice bank questions.
 *
 * Why a projection rather than a second pile of content: everything here is
 * DERIVED from `src/data/deep-dive/**`, which stays the single authored source.
 * Nothing in this file is written by hand, so Excel, Power BI, Tableau and Root
 * Cause Analysis cannot drift between the library and the daily plan — editing
 * the library edits both.
 *
 * Only QUESTION-type items are projected. Concepts are reading material, not
 * timed practice, and stay library-only.
 *
 * The result is that `loadSchedulerQuestions()` — which reads the Question
 * table and knows nothing about Deep Dive — can schedule the four tool skills
 * a data analyst is actually tested on, using the same timer, mastery, spaced
 * repetition and swap machinery as every other question.
 */

import { ALL_DEEP_DIVE } from "./deep-dive";
import type { DeepDiveItem, SourceType } from "./deep-dive/types";
import { COMPANIES } from "./reference";
import type { Category, Difficulty, SeedQuestion } from "./types";

/**
 * Deep Dive section -> the bank category it becomes.
 *
 * The Product sections collapse into a single "Product" category rather than
 * one per section: there are only about forty of them in total, and splitting
 * that across five categories would leave each too small for the scheduler to
 * fill a slot from. The originating section is preserved as the question's
 * pattern, so Pattern Coverage and the day's diversity rule still see the
 * distinction.
 */
const SECTION_TO_CATEGORY: Record<string, Category> = {
  excel: "Excel",
  "power-bi": "Power BI",
  tableau: "Tableau",
  "root-cause": "Root Cause",
  "ba-requirements": "Business Analysis",
  "ba-process": "Business Analysis",
  "ba-delivery": "Business Analysis",
  "product-sense": "Product",
  "product-design": "Product",
  "product-metrics": "Product",
  "product-rca": "Product",
  "product-gtm": "Product",
  "product-guesstimates": "Product",
};

/** Deep Dive section -> the bank topic slug it becomes. */
const SECTION_TO_TOPIC: Record<string, string> = {
  excel: "dd-excel",
  "power-bi": "dd-power-bi",
  tableau: "dd-tableau",
  "root-cause": "dd-root-cause",
  "ba-requirements": "dd-ba-requirements",
  "ba-process": "dd-ba-process",
  "ba-delivery": "dd-ba-delivery",
  "product-sense": "dd-product-sense",
  "product-design": "dd-product-design",
  "product-metrics": "dd-product-metrics",
  "product-rca": "dd-product-rca",
  "product-gtm": "dd-product-gtm",
  "product-guesstimates": "dd-product-guesstimates",
};

/** Which Deep Dive domains are projected into the bank at all. */
const SCHEDULABLE_DOMAINS = new Set(["DATA", "PRODUCT"]);

/**
 * Content types worth timing. Concepts are reading material and stay
 * library-only; cases and guesstimates are answerable and belong in a plan.
 */
const SCHEDULABLE_TYPES = new Set(["QUESTION", "CASE", "GUESSTIMATE"]);

/**
 * How often this shows up in interviews, inferred from how well sourced it is.
 * A question a casebook ties to a real interview outranks one we adapted.
 */
const FREQUENCY_BY_SOURCE: Record<SourceType, number> = {
  REAL_INTERVIEW: 95,
  INTERVIEW_EXPERIENCE: 92,
  CASEBOOK_INTERVIEW_CASE: 88,
  COMMON_INTERVIEW_QUESTION: 82,
  ADAPTED_PRACTICE: 68,
};

const MINUTES_BY_DIFFICULTY: Record<Difficulty, number> = { Easy: 10, Medium: 15, Hard: 20 };

/**
 * A case is a conversation, not a recall question — you structure it, walk the
 * interviewer through it and defend the trade-offs — so it gets the time a real
 * case round takes rather than the time a definition takes.
 */
const MINUTES_BY_CASE_DIFFICULTY: Record<Difficulty, number> = { Easy: 20, Medium: 30, Hard: 35 };

function minutesFor(contentType: string, difficulty: Difficulty): number {
  return contentType === "CASE"
    ? MINUTES_BY_CASE_DIFFICULTY[difficulty]
    : MINUTES_BY_DIFFICULTY[difficulty];
}
const PATTERN_VALUE_BY_DIFFICULTY: Record<Difficulty, number> = { Easy: 60, Medium: 75, Hard: 85 };
const COVERAGE_BY_DIFFICULTY: Record<Difficulty, number> = { Easy: 55, Medium: 70, Hard: 80 };

const COMPANY_SLUGS = new Set(COMPANIES.map((c) => c.slug));

/** "Uber" -> "uber", but only when that company is already in the bank's list. */
function companyTagFor(name: string | undefined): string[] | undefined {
  if (!name) return undefined;
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return COMPANY_SLUGS.has(slug) ? [slug] : undefined;
}

/**
 * Citation kind -> the bank source that represents it.
 *
 * The bank's `source` names the CLASS of source so it resolves to a real row in
 * `SOURCES`; the exact citation (which repository, which casebook and page)
 * is preserved verbatim on `sourceNote`, so nothing is lost by grouping.
 */
const SOURCE_FOR_CITATION: Record<string, string> = {
  GEEKSFORGEEKS: "GeeksforGeeks",
  GITHUB: "GitHub interview question collections",
  CASEBOOK: "Interview casebooks",
  GLASSDOOR: "Community interview reports",
  INTERVIEW_REPORT: "Community interview reports",
  PUBLIC_ASSESSMENT: "Recurring interview questions",
  COMMON_INTERVIEW: "Recurring interview questions",
  ADAPTED: "Written for this app",
};

function joinSections(parts: (string | undefined)[]): string | undefined {
  const body = parts.filter((p) => p && p.trim().length > 0).join("\n\n");
  return body.length > 0 ? body : undefined;
}

function projectItem(item: DeepDiveItem): SeedQuestion | null {
  const category = SECTION_TO_CATEGORY[item.section];
  const topic = SECTION_TO_TOPIC[item.section];
  if (!category || !topic) return null;

  const difficulty = item.difficulty ?? "Medium";
  const citation = item.sources[0];
  // Prefer a citation that can actually be linked. A casebook page and a
  // "recurring across prep resources" note genuinely have no URL, and inventing
  // one would misrepresent where the question came from.
  const linkable = item.sources.find((s) => s.url);

  // The full answer: what you would say, then anything that has to be written out.
  const solution = joinSections([
    item.interviewAnswer,
    ...(item.code ?? []).map((c) => `${c.label ?? c.lang}:\n${c.code}`),
  ]);

  const explanation = joinSections([
    item.detailedExplanation,
    item.commonMistakes?.length
      ? `Common mistakes\n${item.commonMistakes.map((m) => `- ${m}`).join("\n")}`
      : undefined,
    item.followUps?.length
      ? `Likely follow-ups\n${item.followUps.map((f) => `- ${f}`).join("\n")}`
      : undefined,
  ]);

  return {
    id: `dd-${item.id}`,
    category,
    topic,
    // The library's own filter category doubles as the bank's pattern, so the
    // scheduler's "one pattern per day" diversity rule and the Pattern Coverage
    // page both work on Deep Dive material with no extra data.
    pattern: item.category,
    title: item.title,
    difficulty,
    estimatedMinutes: minutesFor(item.contentType, difficulty),
    source: citation ? SOURCE_FOR_CITATION[citation.kind] : undefined,
    sourceUrl: linkable?.url,
    sourceNote: citation
      ? [
          citation.name,
          // A GitHub citation's name already ends with the repository, which is
          // also its title — printing both gave "GitHub — owner/repo — owner/repo".
          citation.title && !citation.name.endsWith(citation.title) ? citation.title : undefined,
          citation.page ? `p. ${citation.page}` : undefined,
        ]
          .filter(Boolean)
          .join(" — ")
      : undefined,
    companyTags: companyTagFor(item.company),
    frequencyScore: FREQUENCY_BY_SOURCE[item.sourceType],
    patternValue: PATTERN_VALUE_BY_DIFFICULTY[difficulty],
    conceptCoverage: COVERAGE_BY_DIFFICULTY[difficulty],
    skillsTested: item.tags,
    prompt: item.question,
    hint: item.hint,
    solution,
    explanation,
    /** Links the bank row back to the library item it was projected from. */
    deepDiveId: item.id,
  };
}

export const DEEP_DIVE_BANK_QUESTIONS: SeedQuestion[] = ALL_DEEP_DIVE.filter(
  (item) => SCHEDULABLE_DOMAINS.has(item.domain) && SCHEDULABLE_TYPES.has(item.contentType),
)
  .map(projectItem)
  .filter((q): q is SeedQuestion => q !== null);

/** Topics the projected questions hang off, added to the bank's topic list. */
export const DEEP_DIVE_BANK_TOPICS = [
  { slug: "dd-excel", name: "Excel", category: "Excel" as Category, weight: 95 },
  { slug: "dd-power-bi", name: "Power BI", category: "Power BI" as Category, weight: 88 },
  { slug: "dd-tableau", name: "Tableau", category: "Tableau" as Category, weight: 85 },
  { slug: "dd-root-cause", name: "Root Cause Analysis", category: "Root Cause" as Category, weight: 92 },
  { slug: "dd-ba-requirements", name: "Requirements and Stakeholders", category: "Business Analysis" as Category, weight: 96 },
  { slug: "dd-ba-process", name: "Process and Modelling", category: "Business Analysis" as Category, weight: 92 },
  { slug: "dd-ba-delivery", name: "Delivery and Validation", category: "Business Analysis" as Category, weight: 90 },
  { slug: "dd-product-sense", name: "Product Sense", category: "Product" as Category, weight: 95 },
  { slug: "dd-product-design", name: "Product Design", category: "Product" as Category, weight: 90 },
  { slug: "dd-product-metrics", name: "Product Metrics", category: "Product" as Category, weight: 96 },
  { slug: "dd-product-rca", name: "Product Root Cause", category: "Product" as Category, weight: 94 },
  { slug: "dd-product-gtm", name: "Go-To-Market", category: "Product" as Category, weight: 82 },
  { slug: "dd-product-guesstimates", name: "Product Guesstimates", category: "Product" as Category, weight: 85 },
];
