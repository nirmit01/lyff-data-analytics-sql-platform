/**
 * The 150-minute scheduler.
 *
 * Hard constraint: the sum of estimated minutes across the produced plan is
 * NEVER allowed to exceed the daily budget. Everything else — the number of
 * questions, the category mix, the difficulty curve — is negotiable and is
 * optimised for interview value per minute.
 *
 * This module is deliberately pure (no Prisma, no I/O) so the constraint can be
 * property-tested directly. See tests/scheduler.test.ts.
 */

import { sessionOrder, topicRank } from "./priority";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type SchedulerQuestion = {
  id: string;
  category: string;
  topic: string; // topic slug
  topicWeight: number; // 0-100 importance of the topic
  pattern: string | null;
  difficulty: Difficulty;
  estimatedMinutes: number;
  frequencyScore: number;
  patternValue: number;
  conceptCoverage: number;
  companies: string[];

  // user state
  status: string;
  masteryScore: number; // 0-100
  attemptCount: number;
  failedCount: number;
  timesOverrun: number;
  lastAttemptAt: Date | null;
  nextReviewAt: Date | null;
};

export type DifficultyMode = "balanced" | "easy-first" | "interview-hard";

export type SchedulerOptions = {
  dailyMinutes: number;
  difficultyMode: DifficultyMode;
  targetCompanies: string[];
  today: Date;
  /** pattern slug -> mastery 0-100 (derived from attempts) */
  patternMastery: Record<string, number>;
  /** topic slug -> mastery 0-100 */
  topicMastery: Record<string, number>;
  /** Category quota overrides, e.g. { DSA: 3, Guesstimate: 0 } */
  quotaOverrides?: Partial<Record<string, number>>;
  /**
   * Varies tie-breaking so a regenerated plan differs from the one it replaced.
   * Omitted for ordinary daily generation, which must stay deterministic.
   */
  seed?: number;
  /**
   * The floor for the day. The scheduler keeps adding worthwhile questions until
   * the plan is at least this long, then stops well before `dailyMinutes`.
   */
  minMinutes?: number;
  /**
   * Questions that must appear if they still fit — yesterday's unsolved work,
   * which carries forward until it is actually solved.
   */
  pinnedQuestionIds?: string[];
  /**
   * Questions to push to the back of the queue: the plan the user just asked to
   * replace. Pressing regenerate means "give me something else", and a question
   * that is both overdue for review and repeatedly failed otherwise outscores
   * everything by so much that it survives every reshuffle.
   *
   * This is a heavy penalty rather than a filter, so a slot with nothing else
   * available still gets filled instead of being dropped from the day.
   */
  excludeQuestionIds?: string[];
  /**
   * Which track's day to build. Decides the slot structure; omitted means the
   * historical default shape.
   */
  track?: string;
  /** The categories a Custom track was built from. */
  customCategories?: string[];
  /**
   * How many days this track has had before today. Decides whose turn it is in
   * a slot that takes turns. Counting days practised rather than calendar days
   * means someone who shows up every third day still sees every tool.
   */
  turn?: number;
};

export type PlannedTask = {
  question: SchedulerQuestion;
  slot: string; // the slot label this question was chosen for
  plannedMinutes: number;
  priority: number;
  reason: string;
};

export type GeneratedPlan = {
  tasks: PlannedTask[];
  totalMinutes: number;
  budgetMinutes: number;
  slotSummary: { slot: string; minutes: number; count: number }[];
  notes: string[];
};

/** Slot definition: a labelled bucket that draws from one or more categories. */
export type Slot = {
  label: string;
  categories: string[];
  /** The categories take the slot in turn, a day each, instead of competing for it. */
  takesTurns?: boolean;
};

/**
 * The shape of a day, covering both tracks this app prepares you for.
 *
 * Data Analyst: SQL, the hands-on tools (Excel, Power BI, Tableau), statistics
 * and probability, and the case-style reasoning slot.
 * Data Science: two DSA questions and the ML/Python slot.
 *
 * Root Cause and Guesstimate share one slot because they are the same kind of
 * work — decompose an ambiguous business question and defend the structure —
 * and keeping them separate pushed the day past its time budget once DSA went
 * back to two questions.
 */
export const DEFAULT_SLOTS: { slot: Slot; count: number }[] = [
  { slot: { label: "SQL", categories: ["SQL"] }, count: 1 },
  // In turn, because Power BI questions outscore Excel ones: competing for the
  // slot, Excel came up once in a fortnight.
  {
    slot: { label: "Excel/BI", categories: ["Excel", "Power BI", "Tableau"], takesTurns: true },
    count: 1,
  },
  { slot: { label: "Probability/Statistics", categories: ["Probability", "Statistics"] }, count: 1 },
  // In turn for the same reason: guesstimates won this slot nearly every day.
  {
    slot: { label: "Case & Estimation", categories: ["Root Cause", "Guesstimate"], takesTurns: true },
    count: 1,
  },
  { slot: { label: "ML/Python", categories: ["ML", "Python"] }, count: 1 },
  { slot: { label: "DSA", categories: ["DSA"] }, count: 2 },
];

/**
 * The shape of a day for each track.
 *
 * These differ because the interviews differ: a data analyst is not asked to
 * implement a trie, and a data scientist is not asked to build a Power BI
 * model. Where a skill genuinely appears in several loops — SQL and statistics
 * most of all — it appears in several tracks, which is correct rather than
 * duplication.
 *
 * "Custom" has no fixed shape; its slots are derived from whatever categories
 * the user picked. See `slotsForCategories`.
 */
export const TRACK_SLOTS: Record<string, { slot: Slot; count: number; onLongDays?: number }[]> = {
  // SQL twice, because it is the skill this interview is actually decided on
  // and the bank is now deep enough to give two genuinely different questions
  // a day without repeating a topic. A third on long days, where the spare time
  // used to go to a second BI question.
  "Data Analyst": [
    { slot: { label: "SQL", categories: ["SQL"] }, count: 2, onLongDays: 3 },
    ...DEFAULT_SLOTS.filter((s) => s.slot.label !== "DSA" && s.slot.label !== "SQL"),
  ],
  // ML and Python each get their own slot. Sharing one, the shorter Python
  // questions won it whenever time was tight and ML went missing for days.
  "Data Science": [
    { slot: { label: "ML", categories: ["ML"] }, count: 1, onLongDays: 2 },
    { slot: { label: "Python", categories: ["Python"] }, count: 1 },
    { slot: { label: "DSA", categories: ["DSA"] }, count: 2 },
    // Listed twice, so statistics has two turns to probability's one.
    {
      slot: {
        label: "Probability/Statistics",
        categories: ["Statistics", "Statistics", "Probability"],
        takesTurns: true,
      },
      count: 1,
    },
    { slot: { label: "SQL", categories: ["SQL"] }, count: 1 },
  ],
  "Product Management": [
    { slot: { label: "Product Sense & Design", categories: ["Product"] }, count: 2, onLongDays: 3 },
    { slot: { label: "Metrics & Root Cause", categories: ["Root Cause"] }, count: 1 },
    { slot: { label: "Estimation", categories: ["Guesstimate"] }, count: 1 },
    { slot: { label: "Experimentation", categories: ["Statistics"] }, count: 1 },
    { slot: { label: "SQL", categories: ["SQL"] }, count: 1 },
  ],
  // Requirements work leads, because that is the part of a BA loop no other
  // track prepares you for. SQL and Excel stay because every BA is tested on
  // them, and the reporting slot covers the BI tool the role actually uses.
  // Long days add Excel rather than requirements work, whose 66 questions would
  // be gone in about three weeks at three a day.
  "Business Analyst": [
    { slot: { label: "Requirements & Process", categories: ["Business Analysis"] }, count: 2 },
    { slot: { label: "SQL", categories: ["SQL"] }, count: 2 },
    { slot: { label: "Excel", categories: ["Excel"] }, count: 1, onLongDays: 2 },
    {
      slot: { label: "Reporting & BI", categories: ["Power BI", "Tableau"], takesTurns: true },
      count: 1,
    },
    {
      slot: { label: "Case & Root Cause", categories: ["Root Cause", "Statistics"], takesTurns: true },
      count: 1,
    },
  ],
};

/** From this many minutes a day, a slot uses its `onLongDays` count. */
const LONG_DAY_MINUTES = 150;

/**
 * How many questions a slot has today.
 *
 * The long-day extra stops once only a fortnight's worth is left at the normal
 * pace. Solved questions never come back, so spending the last of a small bank
 * faster would leave the track without its main topic.
 */
function countFor(
  s: { slot: Slot; count: number; onLongDays?: number },
  questions: SchedulerQuestion[],
  dailyMinutes: number,
): number {
  if (s.onLongDays === undefined || dailyMinutes < LONG_DAY_MINUTES) return s.count;
  const left = questions.filter((q) => s.slot.categories.includes(q.category) && !isSolved(q)).length;
  return left > s.count * 14 ? s.onLongDays : s.count;
}

/**
 * Drop questions another track already scheduled today.
 *
 * A hard exclusion rather than a score penalty: seeing the same question twice
 * in one day because it happens to belong to two of your tracks is never what
 * you wanted.
 *
 * The fallback matters. A narrow Custom track — say SQL only — can have its
 * entire pool already used by another track, and an empty pool would produce a
 * blank day. A repeated question is a much smaller failure than no plan at all,
 * so in that corner the exclusion yields.
 */
export function withoutAlreadyScheduled<T extends { id: string }>(
  scoped: T[],
  alreadyToday: Set<string>,
): T[] {
  const unscheduled = scoped.filter((q) => !alreadyToday.has(q.id));
  return unscheduled.length > 0 ? unscheduled : scoped;
}

/**
 * A day built from an arbitrary set of categories, for the Custom track.
 *
 * One slot per chosen category keeps the mix even; with only a couple of
 * categories chosen, each gets more of the day so the budget still fills.
 */
export function slotsForCategories(categories: string[]): { slot: Slot; count: number }[] {
  if (categories.length === 0) return DEFAULT_SLOTS;
  const perCategory = categories.length <= 2 ? 3 : categories.length <= 4 ? 2 : 1;
  return categories.map((c) => ({ slot: { label: c, categories: [c] }, count: perCategory }));
}

/**
 * The difficulty mix a day aims for.
 *
 * Without this the scoring alone decides, and a day can come out entirely Easy
 * (nothing stretches you) or entirely Hard (nothing finishes inside the
 * budget). These are ceilings rather than exact quotas, so the scheduler still
 * follows the priority score — it just cannot pile everything into one band.
 */
const DIFFICULTY_SHARE: Record<DifficultyMode, Record<Difficulty, number>> = {
  balanced: { Easy: 0.45, Medium: 0.7, Hard: 0.35 },
  // Chosen by someone building up. Hard only when a slot has nothing easier.
  "easy-first": { Easy: 0.9, Medium: 0.5, Hard: 0 },
  // Chosen by someone a fortnight from a loop who wants the real thing.
  "interview-hard": { Easy: 0.2, Medium: 0.6, Hard: 0.8 },
};

/**
 * The minimum each band should reach before the day stops steering toward it.
 *
 * Deliberately not the mirror of DIFFICULTY_SHARE, whose values sum past 1
 * because they are ceilings that are allowed to overlap. Treating those as
 * floors would over-constrain the day. These are modest guarantees: that a
 * balanced session warms up and still finishes on something hard, and — more
 * importantly — that choosing a mode actually changes the day.
 *
 * `difficultyMode` previously only moved `difficultyFit`, which is a tenth of
 * the priority score. Setting "easy-first" therefore shifted a day by a few
 * points and still served Hard questions, which makes the setting a lie. Caps
 * and floors are the levers that bind.
 */
function difficultyFloors(slotCount: number, mode: DifficultyMode): Record<Difficulty, number> {
  if (mode === "easy-first") {
    return { Easy: Math.max(2, Math.round(0.6 * slotCount)), Medium: 1, Hard: 0 };
  }
  if (mode === "interview-hard") {
    return { Easy: 0, Medium: 1, Hard: Math.max(2, Math.round(0.4 * slotCount)) };
  }
  return {
    Easy: Math.max(1, Math.round(0.25 * slotCount)),
    Medium: 1,
    Hard: slotCount >= 4 ? 1 : 0,
  };
}

function difficultyCaps(slotCount: number, mode: DifficultyMode): Record<Difficulty, number> {
  const share = DIFFICULTY_SHARE[mode] ?? DIFFICULTY_SHARE.balanced;
  return {
    Easy: Math.max(1, Math.ceil(share.Easy * slotCount)),
    Medium: Math.max(1, Math.ceil(share.Medium * slotCount)),
    Hard: share.Hard === 0 ? 0 : Math.max(1, Math.ceil(share.Hard * slotCount)),
  };
}

/**
 * A small, stable score wobble so that regenerating a plan actually produces a
 * different one.
 *
 * Without a seed this returns 0, which keeps generation fully deterministic —
 * the daily plan must not reshuffle itself on every page load, and the tests
 * depend on it. `regenerateTodayPlan` passes a fresh seed precisely because the
 * user asked for something new.
 */
function jitter(seed: number | undefined, id: string): number {
  if (!seed) return 0;
  let h = seed >>> 0;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 16_777_619) >>> 0;
  }
  return ((h % 1000) / 1000) * 16;
}

/** Days before a solved question may reappear as a fresh (non-review) pick. */
const REPEAT_COOLDOWN_DAYS = 21;

/**
 * Once a question reaches any of these statuses, the daily plan never offers
 * it again — solving something should permanently free up its slot for
 * material you have not done yet, rather than have it cycle back in every
 * time its spaced-repetition review date arrives. (That review date is still
 * computed and shown on the question's own page; it just no longer feeds
 * today's plan.)
 */
const SOLVED_STATUSES = new Set(["solved", "solved_quickly", "solved_with_hint", "mastered"]);
const isSolved = (q: { status: string }) => SOLVED_STATUSES.has(q.status);

// --------------------------------------------------------------------------
// Scoring
// --------------------------------------------------------------------------

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

function daysSince(date: Date | null, today: Date): number | null {
  if (!date) return null;
  return Math.floor((today.getTime() - date.getTime()) / 86_400_000);
}

/**
 * How weak is the user on what this question teaches? 0 = mastered, 100 = untouched.
 * Blends pattern mastery, topic mastery, and this question's own history.
 */
export function weaknessScore(q: SchedulerQuestion, opts: SchedulerOptions): number {
  const patternM = q.pattern != null ? (opts.patternMastery[q.pattern] ?? 0) : null;
  const topicM = opts.topicMastery[q.topic] ?? 0;

  // Unseen material is a genuine weakness, but a repeatedly failed question is worse.
  const conceptWeakness = 100 - (patternM != null ? 0.6 * patternM + 0.4 * topicM : topicM);

  const failPenalty = Math.min(30, q.failedCount * 12);
  const masteryRelief = q.masteryScore * 0.35; // mastered questions stop being urgent

  return clamp(conceptWeakness + failPenalty - masteryRelief);
}

function companyRelevance(q: SchedulerQuestion, opts: SchedulerOptions): number {
  if (opts.targetCompanies.length === 0) return 50; // neutral when no targets set
  const hits = q.companies.filter((c) => opts.targetCompanies.includes(c)).length;
  if (hits === 0) return 25;
  // One match is already a strong signal; more matches saturate.
  return clamp(60 + hits * 20);
}

/** How well does this question's difficulty match the user's current mode and level? */
function difficultyFit(q: SchedulerQuestion, opts: SchedulerOptions): number {
  const level = clamp(opts.topicMastery[q.topic] ?? 0);
  const rank = q.difficulty === "Easy" ? 0 : q.difficulty === "Medium" ? 1 : 2;

  if (opts.difficultyMode === "easy-first") return [100, 65, 25][rank];
  if (opts.difficultyMode === "interview-hard") return [35, 85, 100][rank];

  // balanced: aim just above current competence, but keep adjacent levels
  // genuinely competitive so a day is never uniformly Easy.
  const targetRank = level < 35 ? 0 : level < 70 ? 1 : 2;
  const distance = Math.abs(rank - targetRank);
  return [100, 75, 40][Math.min(distance, 2)];
}

/**
 * Weighted priority, normalised to 0-100.
 * Weights are exactly the ones specified in the product brief.
 */
export function priorityScore(q: SchedulerQuestion, opts: SchedulerOptions): number {
  const score =
    0.25 * q.frequencyScore +
    0.2 * q.patternValue +
    0.2 * weaknessScore(q, opts) +
    0.15 * companyRelevance(q, opts) +
    0.1 * q.conceptCoverage +
    0.1 * difficultyFit(q, opts);

  return clamp(score);
}

/** Spaced repetition: a question that is due for review gets pushed to the front. */
function reviewBoost(q: SchedulerQuestion, opts: SchedulerOptions): number {
  if (!q.nextReviewAt) return 0;
  const overdueDays = Math.floor((opts.today.getTime() - q.nextReviewAt.getTime()) / 86_400_000);
  if (overdueDays < 0) return 0;
  // Due today = +12, a week overdue = +26, capped.
  return Math.min(30, 12 + overdueDays * 2);
}

/** Recently solved and not yet due? Strongly suppress so days do not repeat. */
function repeatPenalty(q: SchedulerQuestion, opts: SchedulerOptions): number {
  const since = daysSince(q.lastAttemptAt, opts.today);
  if (since == null) return 0;
  if (q.nextReviewAt && q.nextReviewAt.getTime() <= opts.today.getTime()) return 0; // due for review
  if (since >= REPEAT_COOLDOWN_DAYS) return 0;
  const solved = q.status.startsWith("solved") || q.status === "mastered";
  const base = solved ? 70 : 35;
  return base * (1 - since / REPEAT_COOLDOWN_DAYS);
}

export function effectiveScore(q: SchedulerQuestion, opts: SchedulerOptions): number {
  return priorityScore(q, opts) + reviewBoost(q, opts) - repeatPenalty(q, opts);
}

// --------------------------------------------------------------------------
// Quotas
// --------------------------------------------------------------------------

/**
 * Narrows a slot that takes turns to the one category it belongs to today.
 *
 * It becomes that category's own slot, so an unfinished Power BI question
 * carried over from yesterday does not use up Excel's turn. Topics with nothing
 * left to offer, or switched off in Settings, are passed over.
 */
function whoseTurn(slot: Slot, questions: SchedulerQuestion[], turn: number): Slot {
  if (!slot.takesTurns) return slot;
  const open = slot.categories.filter((c) =>
    questions.some((q) => q.category === c && !isSolved(q)),
  );
  if (open.length === 0) return slot;
  const today = open[turn % open.length];
  return { label: today, categories: [today] };
}

/**
 * Turns the default structure into a concrete list of slots for today,
 * shifting emphasis toward whatever the user is weakest at.
 */
export function resolveSlots(
  questions: SchedulerQuestion[],
  opts: SchedulerOptions,
): { slots: Slot[]; covered: Set<string>; waiting: Set<string>; notes: string[] } {
  const notes: string[] = [];
  const shape: { slot: Slot; count: number; onLongDays?: number }[] =
    opts.track === "Custom"
      ? slotsForCategories(opts.customCategories ?? [])
      : (opts.track && TRACK_SLOTS[opts.track]) || DEFAULT_SLOTS;
  const plan: { slot: Slot; count: number }[] = shape.map((s) => ({
    slot: s.slot,
    count: countFor(s, questions, opts.dailyMinutes),
  }));

  // Explicit user overrides win outright.
  if (opts.quotaOverrides) {
    for (const [label, count] of Object.entries(opts.quotaOverrides)) {
      const entry = plan.find((p) => p.slot.label === label);
      if (entry && typeof count === "number") {
        entry.count = Math.max(0, count);
        notes.push(`${label} quota set to ${entry.count} by user.`);
      }
    }
  } else {
    // Adaptive nudge: the weakest slot gains one question, the strongest loses one,
    // but only when the gap is large enough to be meaningful.
    //
    // A slot with no questions says nothing about you. Counting it as mastered
    // made it the strongest every day, so its place always went elsewhere.
    const slotWeakness = plan.flatMap((p) => {
      const pool = questions.filter((q) => p.slot.categories.includes(q.category));
      if (pool.length === 0) return [];
      const avg = pool.reduce((s, q) => s + weaknessScore(q, opts), 0) / pool.length;
      return [{ label: p.slot.label, weakness: avg }];
    });

    const sorted = [...slotWeakness].sort((a, b) => b.weakness - a.weakness);
    const weakest = sorted[0];
    const strongest = sorted[sorted.length - 1];

    if (weakest && strongest && weakest.weakness - strongest.weakness > 25) {
      const w = plan.find((p) => p.slot.label === weakest.label);
      const s = plan.find((p) => p.slot.label === strongest.label);
      if (w && s && s.count > 0) {
        w.count += 1;
        s.count -= 1;
        notes.push(
          `Shifted one slot from ${strongest.label} to ${weakest.label} — that is where you are weakest right now.`,
        );
      }
    }
  }

  // Fill the most asked topics first. Whatever comes last gets the leftover
  // minutes, which at 90 a day left analysts with nothing but Easy SQL.
  const rank = (s: Slot) => Math.min(...s.categories.map((c) => topicRank(opts.track, c)));
  const slots: Slot[] = [];
  for (const p of plan) {
    for (let i = 0; i < p.count; i++) slots.push(whoseTurn(p.slot, questions, (opts.turn ?? 0) + i));
  }
  slots.sort((a, b) => rank(a) - rank(b));

  const covered = new Set(plan.filter((p) => p.count > 0).flatMap((p) => p.slot.categories));
  // Topics that share a turn-taking slot and are not up today.
  const inSlots = new Set(slots.flatMap((s) => s.categories));
  const waiting = new Set([...covered].filter((c) => !inSlots.has(c)));
  return { slots, covered, waiting, notes };
}

// --------------------------------------------------------------------------
// Plan generation
// --------------------------------------------------------------------------

function cheapestIn(pool: SchedulerQuestion[]): number {
  return pool.reduce((m, q) => Math.min(m, q.estimatedMinutes), Number.POSITIVE_INFINITY);
}

function explain(q: SchedulerQuestion, opts: SchedulerOptions): string {
  const bits: string[] = [];
  const w = weaknessScore(q, opts);
  if (q.nextReviewAt && q.nextReviewAt.getTime() <= opts.today.getTime()) bits.push("due for review");
  if (w >= 70) bits.push(q.pattern ? `weak pattern: ${q.pattern}` : "weak topic");
  if (q.frequencyScore >= 85) bits.push("very high interview frequency");
  if (opts.targetCompanies.some((c) => q.companies.includes(c))) bits.push("tagged for a target company");
  if (q.failedCount > 0) bits.push(`failed ${q.failedCount}x before`);
  if (bits.length === 0) bits.push("high pattern value");
  return bits.join(", ");
}

/**
 * Generate today's plan.
 *
 * Guarantees:
 *  - totalMinutes <= dailyMinutes, always
 *  - no question appears twice
 *  - at most one question per pattern, unless it is an intentional review
 */
export function generatePlan(
  questions: SchedulerQuestion[],
  opts: SchedulerOptions,
): GeneratedPlan {
  const budget = Math.max(0, opts.dailyMinutes);
  const { slots, covered, waiting, notes } = resolveSlots(questions, opts);

  const chosen: PlannedTask[] = [];
  const usedIds = new Set<string>();
  const usedPatterns = new Set<string>();
  let remaining = budget;

  const caps = difficultyCaps(slots.length, opts.difficultyMode);
  const takenByDifficulty: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };

  const isDue = (q: SchedulerQuestion) =>
    !!q.nextReviewAt && q.nextReviewAt.getTime() <= opts.today.getTime();

  const take = (q: SchedulerQuestion, slotLabel: string) => {
    chosen.push({
      question: q,
      slot: slotLabel,
      plannedMinutes: q.estimatedMinutes,
      priority: Math.round(priorityScore(q, opts)),
      reason: explain(q, opts),
    });
    usedIds.add(q.id);
    if (q.pattern) usedPatterns.add(q.pattern);
    takenByDifficulty[q.difficulty] += 1;
    remaining -= q.estimatedMinutes;
  };

  /** Over its share of the day already? Then it has to be clearly better to win. */
  const difficultyPenalty = (q: SchedulerQuestion) =>
    takenByDifficulty[q.difficulty] >= caps[q.difficulty] ? 55 : 0;

  /**
   * The mirror of the cap: a band nobody has filled yet gets a push.
   *
   * Without this the caps were a ceiling with no floor, so nothing ever pulled
   * a day TOWARD a mix — it only stopped one band running away. `difficultyFit`
   * was supposed to do the pulling, but it is a tenth of the score, so an Easy
   * question's fit advantage is worth about 2.5 points while a high-frequency
   * Medium wins roughly 9 on frequency and pattern value alone. The result was
   * a fortnight of Data Analyst days containing 24 Medium questions and one
   * Easy, with fifty-odd Easy questions sitting unused in the bank.
   *
   * Sized to match the penalty, and it stops as soon as the band reaches its
   * floor, so it shapes the opening of a day and then gets out of the way. It
   * changes which candidate wins a slot, never which slots exist.
   */
  const floors = difficultyFloors(slots.length, opts.difficultyMode);
  const difficultyBoost = (q: SchedulerQuestion) =>
    takenByDifficulty[q.difficulty] < floors[q.difficulty] ? 50 : 0;

  /**
   * Large enough to outrank any combination of priority, review boost and
   * weakness, so "give me a different plan" is honoured — but still finite, so
   * a slot whose only candidates were in the old plan is filled rather than
   * skipped.
   */
  const justReplaced = new Set(opts.excludeQuestionIds ?? []);
  const replacedPenalty = (q: SchedulerQuestion) => (justReplaced.has(q.id) ? 1000 : 0);

  // ---- Phase 0: carry forward whatever is still unsolved ----
  // Yesterday's unfinished work comes first, so a question you did not solve
  // stays in front of you instead of being quietly replaced by a new one.
  const slotFor = (q: SchedulerQuestion) =>
    slots.find((s) => s.categories.includes(q.category))?.label ?? q.category;

  if (opts.pinnedQuestionIds?.length) {
    const pinned = opts.pinnedQuestionIds
      .map((id) => questions.find((q) => q.id === id))
      .filter((q): q is SchedulerQuestion => !!q && !isSolved(q));

    for (const q of pinned) {
      if (usedIds.has(q.id)) continue;
      if (q.estimatedMinutes > remaining) {
        notes.push(`Carried-over "${q.id}" did not fit today's remaining time.`);
        continue;
      }
      take(q, slotFor(q));
    }
    if (chosen.length > 0) {
      notes.push(
        `${chosen.length} question${chosen.length === 1 ? "" : "s"} carried over from your last session, still unsolved.`,
      );
    }
  }

  const poolFor = (slot: Slot) =>
    questions.filter(
      (q) => slot.categories.includes(q.category) && !usedIds.has(q.id) && !isSolved(q),
    );

  // ---- Phase 1: fill every required slot, cheapest-feasible-aware ----
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    // A carried-over question already satisfies the slot it belongs to.
    const alreadyFilled = chosen.filter((t) => t.slot === slot.label).length;
    const neededForLabel = slots.filter((s) => s.label === slot.label).length;
    if (alreadyFilled >= neededForLabel) continue;

    const pool = poolFor(slot);
    if (pool.length === 0) {
      notes.push(`No questions left for ${slot.label}.`);
      continue;
    }

    // Reserve enough time for the slots we still have to fill after this one.
    // Slots run most important first, so when this one cannot be filled beside
    // all of them, the least important give up their time until it can.
    const later = slots
      .slice(i + 1)
      .map(poolFor)
      .filter((p) => p.length > 0)
      .map(cheapestIn);
    const fits = () => {
      const reserve = later.reduce((sum, minutes) => sum + minutes, 0);
      return pool.filter((q) => q.estimatedMinutes <= remaining - reserve);
    };
    let affordable = fits();
    while (affordable.length === 0 && later.length > 0) {
      later.pop();
      affordable = fits();
    }
    if (affordable.length === 0) {
      notes.push(`Skipped a ${slot.label} slot — no option fits the remaining ${remaining} min.`);
      continue;
    }

    // The share of the remaining budget this slot can fairly claim. Used to stop
    // the scheduler quietly filling the day with the shortest questions it can find.
    const slotsLeft = slots.length - i;
    const fairShare = slotsLeft > 0 ? remaining / slotsLeft : remaining;

    const ranked = affordable
      .map((q) => {
        let score = effectiveScore(q, opts);
        // Diversity: penalise repeating a pattern already covered today.
        if (q.pattern && usedPatterns.has(q.pattern) && !isDue(q)) score -= 45;
        // Keep the day's easy/medium/hard mix inside its bands.
        score -= difficultyPenalty(q);
        score += difficultyBoost(q);
        score -= replacedPenalty(q);
        // Budget fit: mild nudge toward questions that actually use the slot.
        const ratio = q.estimatedMinutes / Math.max(1, fairShare);
        score += 10 * (1 - Math.min(1, Math.abs(1 - ratio)));
        score += jitter(opts.seed, q.id);
        return { q, score };
      })
      .sort((a, b) => b.score - a.score || a.q.id.localeCompare(b.q.id));

    take(ranked[0].q, slot.label);
  }

  // ---- Phase 2: spend leftover time on the highest-value affordable extras ----
  // Strictly bounded. The structured slots are the plan; this only mops up
  // leftover minutes, and never turns the day into a pile of cheap questions.
  const MAX_BONUS = 2;
  const floor = Math.min(opts.minMinutes ?? 0, budget);
  let bonusAdded = 0;

  /**
   * Bonus questions come from the same categories the day was built from.
   *
   * Without this, leftover minutes were filled from the entire bank — so a
   * Custom track set to "Business Analysis and SQL" could still be handed a
   * machine learning question, which is exactly the thing a chosen track is
   * supposed to prevent.
   */
  while (remaining > 0) {
    // Below the floor the day is too short to be worth sitting down for, so keep
    // adding. Above it, only a couple of genuinely high-value extras.
    const belowFloor = budget - remaining < floor;
    if (!belowFloor && bonusAdded >= MAX_BONUS) break;

    const extras = questions
      .filter(
        (q) =>
          !usedIds.has(q.id) &&
          !isSolved(q) &&
          q.estimatedMinutes <= remaining &&
          (covered.size === 0 || covered.has(q.category)),
      )
      .map((q) => {
        let score = effectiveScore(q, opts);
        if (q.pattern && usedPatterns.has(q.pattern) && !isDue(q)) score -= 45;
        score -= difficultyPenalty(q);
        score += difficultyBoost(q);
        score -= replacedPenalty(q);
        // Keep the day varied: each question already taken from a category
        // makes another one from that category markedly less attractive.
        const already = chosen.filter((t) => t.question.category === q.category).length;
        score -= already * 22;
        // Not its turn today: only if the day would otherwise be too short.
        if (waiting.has(q.category)) score -= 100;
        score += jitter(opts.seed, q.id);
        return { q, score };
      })
      .sort((a, b) => b.score - a.score || a.q.id.localeCompare(b.q.id));

    if (extras.length === 0) break;
    const best = extras[0];
    // Do not add filler: require the extra to be genuinely worth the minutes —
    // unless the day has not yet reached its floor, where something beats nothing.
    if (!belowFloor && best.score < 55) break;
    if (!belowFloor) bonusAdded++;

    take(best.q, `${best.q.category} (bonus)`);
  }

  const ordered = sessionOrder(opts.track, chosen);
  const totalMinutes = ordered.reduce((s, t) => s + t.plannedMinutes, 0);

  // Defensive: the loops above cannot overspend, but assert it rather than trust it.
  if (totalMinutes > budget) {
    throw new Error(`Scheduler produced ${totalMinutes} min against a ${budget} min budget`);
  }

  const slotSummary = summariseSlots(ordered);
  if (budget - totalMinutes > 0) {
    notes.push(`${budget - totalMinutes} min left unassigned — nothing valuable enough fits.`);
  }

  return { tasks: ordered, totalMinutes, budgetMinutes: budget, slotSummary, notes };
}

function summariseSlots(tasks: PlannedTask[]) {
  const map = new Map<string, { slot: string; minutes: number; count: number }>();
  for (const t of tasks) {
    const key = t.slot.replace(" (bonus)", "");
    const entry = map.get(key) ?? { slot: key, minutes: 0, count: 0 };
    entry.minutes += t.plannedMinutes;
    entry.count += 1;
    map.set(key, entry);
  }
  return [...map.values()].sort((a, b) => b.minutes - a.minutes);
}

// --------------------------------------------------------------------------
// Swapping
// --------------------------------------------------------------------------

export type SwapCandidate = {
  question: SchedulerQuestion;
  priority: number;
  fitsBudget: boolean;
  similarity: number;
  reason: string;
};

export type SwapRequest = {
  /** Every task currently in the plan, including the one being replaced. */
  current: { questionId: string; plannedMinutes: number }[];
  /** The task the user wants to replace. */
  replaceQuestionId: string;
  /** Restrict alternatives to these categories. Omit to keep the same category. */
  targetCategories?: string[];
  /** "similar" keeps difficulty and length close; "easier" and "shorter" relax one axis. */
  mode?: "similar" | "easier" | "harder" | "shorter";
};

/**
 * Find replacements for one task that keep the whole plan inside the budget.
 *
 * The budget check is done against the WHOLE plan, not against the outgoing
 * question alone, so a swap can legitimately pick something longer whenever
 * the rest of the day leaves room.
 */
export function findSwapCandidates(
  questions: SchedulerQuestion[],
  req: SwapRequest,
  opts: SchedulerOptions,
  limit = 8,
): SwapCandidate[] {
  const outgoing = questions.find((q) => q.id === req.replaceQuestionId);
  const inPlan = new Set(req.current.map((t) => t.questionId));

  const otherMinutes = req.current
    .filter((t) => t.questionId !== req.replaceQuestionId)
    .reduce((s, t) => s + t.plannedMinutes, 0);
  const headroom = opts.dailyMinutes - otherMinutes;

  const categories = req.targetCategories ?? (outgoing ? [outgoing.category] : []);
  const mode = req.mode ?? "similar";
  const rank = (d: Difficulty) => (d === "Easy" ? 0 : d === "Medium" ? 1 : 2);

  const base = questions.filter(
    (q) =>
      !inPlan.has(q.id) &&
      !isSolved(q) &&
      (categories.length === 0 || categories.includes(q.category)),
  );

  // "easier", "harder" and "shorter" are explicit user intent, so they filter
  // rather than merely nudge. Fall back to the full pool if nothing qualifies.
  const matchesMode = (q: SchedulerQuestion) => {
    if (!outgoing || mode === "similar") return true;
    if (mode === "easier") return rank(q.difficulty) < rank(outgoing.difficulty);
    if (mode === "harder") return rank(q.difficulty) > rank(outgoing.difficulty);
    return q.estimatedMinutes < outgoing.estimatedMinutes;
  };

  const strict = base.filter((q) => matchesMode(q) && q.estimatedMinutes <= headroom);
  const pool = strict.length > 0 ? strict : base;

  const scored = pool.map((q) => {
    const fitsBudget = q.estimatedMinutes <= headroom;

    let similarity = 100;
    if (outgoing) {
      similarity -= Math.abs(q.estimatedMinutes - outgoing.estimatedMinutes) * 2;
      similarity -= Math.abs(rank(q.difficulty) - rank(outgoing.difficulty)) * 15;
      if (q.topic === outgoing.topic) similarity += 20;
      if (q.pattern && q.pattern === outgoing.pattern) similarity += 10;
    }

    // Mode adjustments
    if (outgoing) {
      if (mode === "easier" && rank(q.difficulty) >= rank(outgoing.difficulty)) similarity -= 40;
      if (mode === "harder" && rank(q.difficulty) <= rank(outgoing.difficulty)) similarity -= 40;
      if (mode === "shorter" && q.estimatedMinutes >= outgoing.estimatedMinutes) similarity -= 40;
    }

    const priority = priorityScore(q, opts);
    const score = 0.55 * effectiveScore(q, opts) + 0.45 * clamp(similarity, -100, 120);

    return {
      question: q,
      priority: Math.round(priority),
      fitsBudget,
      similarity: Math.round(clamp(similarity, 0, 100)),
      reason: explain(q, opts),
      _score: score,
    };
  });

  return scored
    .filter((c) => c.fitsBudget)
    .sort((a, b) => b._score - a._score || a.question.id.localeCompare(b.question.id))
    .slice(0, limit)
    .map(({ _score, ...rest }) => rest);
}

/** Would applying this swap keep the plan legal? */
export function swapKeepsBudget(
  current: { questionId: string; plannedMinutes: number }[],
  replaceQuestionId: string,
  incomingMinutes: number,
  dailyMinutes: number,
): boolean {
  const other = current
    .filter((t) => t.questionId !== replaceQuestionId)
    .reduce((s, t) => s + t.plannedMinutes, 0);
  return other + incomingMinutes <= dailyMinutes;
}
