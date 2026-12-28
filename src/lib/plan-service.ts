import { prisma, getSettings, progressKey } from "./db";
import { dateKey, daysBetween, userZone } from "./clock";
import {
  findSwapCandidates,
  generatePlan,
  swapKeepsBudget,
  type SchedulerOptions,
  type SchedulerQuestion,
  type SwapRequest,
  withoutAlreadyScheduled,
} from "./scheduler";
import { sessionOrder } from "./priority";
import { applyAttempt, EMPTY_PROGRESS, rollUpMastery, type Outcome } from "./mastery";
import { TRACK_CATEGORIES, type Track } from "@/data/types";
import { isRetired, questionsVisibleTo } from "./retired";

function parseJson<T>(s: string, fallback: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

/** Load the whole bank plus the user's progress, shaped for the scheduler. */
export async function loadSchedulerQuestions(userId: string): Promise<SchedulerQuestion[]> {
  const rows = await prisma.question.findMany({
    include: {
      topic: true,
      // Only THIS user's progress row, so one account can never see another's.
      progress: { where: { userId } },
      companies: { include: { company: true } },
    },
  });

  return rows.map((q) => ({
    id: q.id,
    category: q.category,
    topic: q.topic.slug,
    topicWeight: q.topic.weight,
    pattern: q.pattern,
    difficulty: q.difficulty as SchedulerQuestion["difficulty"],
    estimatedMinutes: q.estimatedMinutes,
    frequencyScore: q.frequencyScore,
    patternValue: q.patternValue,
    conceptCoverage: q.conceptCoverage,
    companies: q.companies.map((c) => c.company.slug),
    status: q.progress[0]?.status ?? "not_started",
    masteryScore: q.progress[0]?.masteryScore ?? 0,
    attemptCount: q.progress[0]?.attemptCount ?? 0,
    failedCount: q.progress[0]?.failedCount ?? 0,
    timesOverrun: q.progress[0]?.timesOverrun ?? 0,
    lastAttemptAt: q.progress[0]?.lastAttemptDate ?? null,
    nextReviewAt: q.progress[0]?.nextReviewDate ?? null,
  }));
}

/** Mastery rolled up by pattern and by topic, for the scheduler and the dashboard. */
export async function loadMasteryMaps(userId: string) {
  const rows = await prisma.question.findMany({
    where: questionsVisibleTo(userId),
    select: {
      pattern: true,
      topicId: true,
      topic: { select: { slug: true, name: true, category: true } },
      progress: { where: { userId }, select: { masteryScore: true, attemptCount: true } },
    },
  });

  const patternRows = rows
    .filter((r) => r.pattern)
    .map((r) => ({
      key: r.pattern!,
      label: r.pattern!,
      mastery: r.progress[0]?.masteryScore ?? 0,
      attempted: (r.progress[0]?.attemptCount ?? 0) > 0,
    }));

  const topicRows = rows.map((r) => ({
    key: r.topic.slug,
    label: r.topic.name,
    mastery: r.progress[0]?.masteryScore ?? 0,
    attempted: (r.progress[0]?.attemptCount ?? 0) > 0,
  }));

  const patterns = rollUpMastery(patternRows);
  const topics = rollUpMastery(topicRows);

  const patternMastery: Record<string, number> = {};
  for (const p of patterns) patternMastery[p.key] = p.mastery;
  const topicMastery: Record<string, number> = {};
  for (const t of topics) topicMastery[t.key] = t.mastery;

  return { patterns, topics, patternMastery, topicMastery };
}

/**
 * The day is a BAND, not a fixed number.
 *
 * `settings.dailyMinutes` is the ceiling; the scheduler keeps adding worthwhile
 * questions until it has at least this many minutes, then stops. Landing
 * anywhere in 120-150 is a real day's work, and refusing to pad to exactly the
 * ceiling is what stops the last slot being filled with whatever happens to fit.
 */
export function minutesFloorFor(dailyMinutes: number): number {
  return Math.min(120, Math.round(dailyMinutes * 0.8));
}

export async function schedulerOptions(
  userId: string,
  overrides: Partial<SchedulerOptions> = {},
): Promise<SchedulerOptions> {
  const settings = await getSettings(userId);
  const { patternMastery, topicMastery } = await loadMasteryMaps(userId);
  return {
    dailyMinutes: settings.dailyMinutes,
    minMinutes: minutesFloorFor(settings.dailyMinutes),
    difficultyMode: settings.difficultyMode as SchedulerOptions["difficultyMode"],
    targetCompanies: parseJson<string[]>(settings.targetCompanies, []),
    today: new Date(),
    patternMastery,
    topicMastery,
    ...overrides,
  };
}

/** How many unfinished questions follow you into the next day. */
const CARRY_MAX = 2;
/** How many days back count as "you have just been shown this". */
const RECENT_DAYS = 5;

/**
 * What yesterday means for today.
 *
 * `keep` comes back tomorrow: a couple of unfinished questions, the ones you
 * had started before the ones you never opened. `rest` is everything else you
 * were recently shown and did not touch. It is still unsolved and still in the
 * bank, but it goes to the back of the queue so the day in front of you is new.
 *
 * All of it used to be kept. Skip a day and tomorrow was the same set again,
 * nine questions out of nine, for as long as you stayed away.
 *
 * `recent` is newest first. `solved` covers questions finished outside the plan.
 */
export function carryForward(
  recent: { tasks: { questionId: string; status: string; elapsedSeconds: number }[] }[],
  solved: Set<string>,
): { keep: string[]; rest: string[] } {
  const open = (recent[0]?.tasks ?? []).filter(
    (t) => t.status !== "done" && !solved.has(t.questionId),
  );
  const stale = stuckQuestionIds(recent.slice(0, CARRY_LIMIT));

  // Started, then never opened, then skipped on purpose.
  const rank = (t: { status: string; elapsedSeconds: number }) =>
    t.status === "skipped" ? 2 : t.elapsedSeconds > 0 || t.status === "in_progress" ? 0 : 1;
  const keep = open
    .filter((t) => !stale.has(t.questionId))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, CARRY_MAX)
    .map((t) => t.questionId);

  const shown = recent.flatMap((p) => p.tasks).filter((t) => t.status !== "done");
  const rest = [...new Set(shown.map((t) => t.questionId))].filter(
    (id) => !keep.includes(id) && !solved.has(id),
  );
  return { keep, rest };
}

/** What the day before showed, so a question that returns can say so. */
export async function previousQuestionIds(userId: string, plan: FullPlan): Promise<Set<string>> {
  const previous = await prisma.dailyPlan.findFirst({
    where: { userId, track: plan.track, date: { lt: plan.date } },
    orderBy: { date: "desc" },
    select: { tasks: { select: { questionId: true } } },
  });
  return new Set(previous?.tasks.map((t) => t.questionId));
}

/**
 * Scoped to one track: unfinished Data Science work should not appear in
 * tomorrow's Product Management day.
 */
async function carryForwardFor(userId: string, beforeDate: string, track: string) {
  const recent = await prisma.dailyPlan.findMany({
    where: { userId, track, date: { lt: beforeDate } },
    orderBy: { date: "desc" },
    take: RECENT_DAYS,
    include: {
      tasks: {
        orderBy: { position: "asc" },
        select: { questionId: true, status: true, elapsedSeconds: true },
      },
    },
  });

  // A task can be left "pending" and yet be solved from the question page, so
  // the plan alone is not enough. Check the progress rows too.
  const solved = await prisma.userProgress.findMany({
    where: {
      userId,
      questionId: { in: recent.flatMap((p) => p.tasks.map((t) => t.questionId)) },
      status: { in: SOLVED_STATUSES },
    },
    select: { questionId: true },
  });
  return carryForward(recent, new Set(solved.map((s) => s.questionId)));
}

/**
 * How many days running an untouched question keeps its guaranteed slot.
 *
 * Carrying unfinished work forward is the point — it is what stops you quietly
 * abandoning the hard ones. Carrying it forward FOREVER is a different thing:
 * one skipped question pins a slot every day for the rest of time, and since
 * 759 of the 982 questions are self-graded — no answer box, so finishing them
 * means remembering to click how it went — a day you simply did not sit down
 * for poisons every day after it. Real data had four questions pinned three
 * days running on one account, which is exactly the "same questions every day"
 * complaint.
 */
const CARRY_LIMIT = 3;

/**
 * Questions that have been carried unfinished for CARRY_LIMIT days running.
 *
 * They lose the guaranteed slot, not their place in the bank: the scheduler
 * still ranks them normally, and an untouched question scores well on weakness,
 * so a genuinely important one comes back on its own merits rather than by
 * sitting in the pinned list indefinitely.
 */
export function stuckQuestionIds(
  recent: { tasks: { questionId: string; status: string }[] }[],
): Set<string> {
  if (recent.length < CARRY_LIMIT) return new Set();

  const stuck = new Set<string>();
  for (const { questionId } of recent[0].tasks) {
    const everyDay = recent.every((plan) =>
      plan.tasks.some((t) => t.questionId === questionId && t.status !== "done"),
    );
    if (everyDay) stuck.add(questionId);
  }
  return stuck;
}

export async function dayNumberFor(userId: string, date = new Date()): Promise<number> {
  const settings = await getSettings(userId);
  const zone = await userZone();
  const start = dateKey(new Date(settings.startDate), zone);
  return Math.max(1, daysBetween(start, dateKey(date, zone)) + 1);
}

const planIncludeFor = (userId: string) =>
  ({
    tasks: {
      orderBy: { position: "asc" as const },
      include: {
        question: {
          include: {
            topic: true,
            source: true,
            companies: { include: { company: true } },
            progress: { where: { userId } },
          },
        },
      },
    },
  }) satisfies Parameters<typeof prisma.dailyPlan.findUnique>[0]["include"];

export type FullPlan = NonNullable<Awaited<ReturnType<typeof findPlan>>>;

/**
 * The statuses that mean the question is done with.
 *
 * Kept in one place because three separate things depend on agreeing: the
 * scheduler's exclusion, the carry-forward check, and the reconciliation below.
 * They had drifted into three copies of the same array.
 */
export const SOLVED_STATUSES = ["solved", "solved_quickly", "solved_with_hint", "mastered"];

export async function findPlan(userId: string, date: string, track: string) {
  const plan = await prisma.dailyPlan.findUnique({
    where: { userId_date_track: { userId, date, track } },
    include: planIncludeFor(userId),
  });
  // Ordered on the way out rather than by the stored position, so a swapped-in
  // question takes its own topic's place instead of the old question's.
  return plan && { ...plan, tasks: sessionOrder(track, plan.tasks) };
}

/**
 * Everything this user already has scheduled today on their OTHER tracks.
 *
 * A plan is generated per track, and each generation only knew about questions
 * solved BEFORE it ran — never about what a sibling track had just scheduled.
 * Because SQL and statistics deliberately appear in several tracks, the same
 * question landed in two or three of the day's plans at once: one real account
 * had `stat-020` sitting in Business Analyst, Data Science and Product
 * Management on the same date. Solve it in one, switch track, and there it is
 * again — which is exactly the "I already solved this" complaint.
 */
async function questionIdsScheduledToday(
  userId: string,
  date: string,
  exceptTrack: string,
): Promise<Set<string>> {
  const others = await prisma.dailyPlan.findMany({
    where: { userId, date, track: { not: exceptTrack } },
    select: { tasks: { select: { questionId: true } } },
  });
  return new Set(others.flatMap((p) => p.tasks.map((t) => t.questionId)));
}

/**
 * Mark tasks done whose question has since been solved somewhere else.
 *
 * A plan is a snapshot taken when it was generated. Solving a question from its
 * own page, or from another track's plan for the same day, updates progress but
 * leaves this plan's copy sitting at "pending" forever — so the day never
 * completes and the question reads as outstanding work you have already done.
 *
 * Reconciling on read keeps the stored plan honest rather than papering over it
 * in the UI, which means the completion count and the carry-forward both agree.
 */
async function reconcileSolvedTasks(userId: string, plan: FullPlan): Promise<FullPlan> {
  const pending = plan.tasks.filter((t) => t.status !== "done").map((t) => t.questionId);
  if (pending.length === 0) return plan;

  const solved = await prisma.userProgress.findMany({
    where: { userId, questionId: { in: pending }, status: { in: SOLVED_STATUSES } },
    select: { questionId: true },
  });
  if (solved.length === 0) return plan;

  await prisma.dailyTask.updateMany({
    where: {
      planId: plan.id,
      questionId: { in: solved.map((s) => s.questionId) },
      status: { not: "done" },
    },
    data: { status: "done" },
  });

  // completeTask closes a plan once nothing is left; a plan finished this way
  // has to be closed here too, or it stays "active" with every task done.
  const stillOpen = await prisma.dailyTask.count({
    where: { planId: plan.id, status: { not: "done" } },
  });
  if (stillOpen === 0 && plan.status !== "completed") {
    await prisma.dailyPlan.update({ where: { id: plan.id }, data: { status: "completed" } });
  }

  return (await findPlan(userId, plan.date, plan.track)) ?? plan;
}

export type TrackConfig = { dailyMinutes: number; focusCategories: string[] };

/**
 * The settings that apply to one track.
 *
 * Per-track overrides live in `trackConfig`; anything absent falls back to the
 * account-level values, so an account that never touched a track still gets a
 * sensible day rather than an empty one.
 */
export async function trackSettings(userId: string, track: string): Promise<TrackConfig> {
  const settings = await getSettings(userId);
  const all = parseJson<Record<string, Partial<TrackConfig>>>(settings.trackConfig, {});
  const forTrack = all[track] ?? {};

  return {
    dailyMinutes: forTrack.dailyMinutes ?? settings.dailyMinutes,
    focusCategories: focusFor(all, track, parseJson<string[]>(settings.focusCategories, [])),
  };
}

/**
 * The topics chosen for one track. Empty means no restriction.
 *
 * The account-level list predates tracks, so it only speaks for accounts that
 * have never saved a track. After that it holds whichever track was saved last:
 * falling back to it gave someone who set up Data Analyst and then switched to
 * Data Science only the topics the two share, with no DSA or ML at all.
 */
export function focusFor(
  byTrack: Record<string, Partial<TrackConfig>>,
  track: string,
  accountLevel: string[],
): string[] {
  const own = byTrack[track]?.focusCategories;
  if (own) return own;
  return Object.keys(byTrack).length === 0 ? accountLevel : [];
}

/** The track the app is currently showing for this account. */
export async function activeTrackFor(userId: string): Promise<string> {
  const settings = await getSettings(userId);
  return settings.activeTrack || "Data Analyst";
}

/**
 * Today's plan, generating it on first visit of the day.
 *
 * The natural daily roll-over carries a couple of unfinished questions forward.
 * An explicit regenerate does not: it keeps only what you have already finished
 * today. It is the deliberate escape hatch when the
 * day in front of you is not the day you want, so it re-picks from scratch and
 * varies its tie-breaking so the result actually differs.
 */
export async function getOrCreateTodayPlan(userId: string, force = false, trackArg?: string) {
  const date = dateKey(new Date(), await userZone());
  const track = trackArg ?? (await activeTrackFor(userId));
  const existing = await findPlan(userId, date, track);
  if (existing && !force) return reconcileSolvedTasks(userId, existing);

  const [allQuestions, baseOpts, dayNumber, carried, config, turn] = await Promise.all([
    loadSchedulerQuestions(userId),
    schedulerOptions(userId),
    dayNumberFor(userId),
    force ? Promise.resolve({ keep: [], rest: [] }) : carryForwardFor(userId, date, track),
    trackSettings(userId, track),
    prisma.dailyPlan.count({ where: { userId, track, date: { lt: date } } }),
  ]);

  const alreadyToday = await questionIdsScheduledToday(userId, date, track);

  /**
   * What this track is allowed to draw from.
   *
   * A named track is scoped to its own categories, narrowed further by any
   * topics the user unticked for it. Custom has no inherent categories, so its
   * selection IS the track.
   */
  const trackCategories: string[] =
    track === "Custom"
      ? config.focusCategories
      : (TRACK_CATEGORIES[track as Track] ?? []).filter(
          (c) => config.focusCategories.length === 0 || config.focusCategories.includes(c),
        );

  const scoped =
    trackCategories.length > 0
      ? allQuestions.filter((q) => trackCategories.includes(q.category))
      : allQuestions;

  // A retired question already finished today still counts, through `finished`.
  const available = withoutAlreadyScheduled(scoped, alreadyToday).filter((q) => !isRetired(q.id));

  /**
   * Asking for a new set must not undo work. What is finished today stays, and
   * the scheduler builds the rest of the day around it: those questions take
   * their own slot and their own minutes, so three done out of nine leaves six
   * new ones rather than nine.
   */
  const finished = force ? (existing?.tasks.filter((t) => t.status === "done") ?? []) : [];
  const finishedIds = new Set(finished.map((t) => t.questionId));
  const questions = [
    ...available.filter((q) => !finishedIds.has(q.id)),
    ...allQuestions
      .filter((q) => finishedIds.has(q.id))
      .map((q) => ({ ...q, status: "not_started" })),
  ];

  /**
   * Everything rerolled today, accumulated.
   *
   * Excluding only the plan being replaced is not enough: a question that is
   * overdue for review and has been failed before outscores the field so
   * heavily that it returns on the very next reroll, so the user sees it every
   * other press. Carrying the list forward keeps it gone for the rest of the
   * day, which is what pressing the button repeatedly plainly means.
   */
  const rerolled = force
    ? [
        ...new Set([
          ...parseJson<string[]>(existing?.rerolledQuestionIds ?? "[]", []),
          ...(existing?.tasks.map((t) => t.questionId) ?? []),
        ]),
      ].filter((id) => !finishedIds.has(id))
    : [];

  const trackOpts: SchedulerOptions = {
    ...baseOpts,
    track,
    customCategories: trackCategories,
    turn,
    dailyMinutes: config.dailyMinutes,
    minMinutes: minutesFloorFor(config.dailyMinutes),
  };

  const opts: SchedulerOptions = force
    ? {
        ...trackOpts,
        seed: Date.now(),
        pinnedQuestionIds: [...finishedIds],
        excludeQuestionIds: rerolled,
      }
    : { ...trackOpts, pinnedQuestionIds: carried.keep, excludeQuestionIds: carried.rest };

  const generated = generatePlan(questions, opts);

  const fresh = generated.tasks.filter((t) => !finishedIds.has(t.question.id));
  const newTasks = fresh.map((t, i) => ({
    questionId: t.question.id,
    position: finished.length + i,
    plannedMinutes: t.plannedMinutes,
  }));

  if (existing) {
    // In place, so finished tasks keep their time and result.
    await prisma.$transaction([
      prisma.dailyTask.deleteMany({ where: { planId: existing.id, status: { not: "done" } } }),
      prisma.dailyPlan.update({
        where: { id: existing.id },
        data: {
          status: newTasks.length > 0 ? "active" : existing.status,
          targetMinutes: opts.dailyMinutes,
          plannedMinutes: [...finished, ...newTasks].reduce((sum, t) => sum + t.plannedMinutes, 0),
          rerolledQuestionIds: JSON.stringify(rerolled),
          tasks: { create: newTasks },
        },
      }),
    ]);
    return (await findPlan(userId, date, track))!;
  }

  try {
    await prisma.dailyPlan.create({
      data: {
        userId,
        dayNumber,
        date,
        track,
        targetMinutes: opts.dailyMinutes,
        plannedMinutes: generated.totalMinutes,
        rerolledQuestionIds: JSON.stringify(rerolled),
        tasks: {
          create: newTasks,
        },
      },
    });
  } catch (e) {
    /**
     * Two requests can reach this point at once — a revalidated page rendering
     * on the server while the browser is already navigating to /today — and
     * both will have seen no plan. The loser of that race must return the plan
     * the winner created rather than failing the whole page render.
     *
     * Both unique constraints on DailyPlan express the same fact: one plan per
     * user per day. So if either fires, today's plan now exists.
     */
    if (!isUniqueConstraintError(e)) throw e;
    const raced = await findPlan(userId, date, track);
    if (raced) return raced;
    throw e;
  }

  return (await findPlan(userId, date, track))!;
}

/** Prisma's "unique constraint failed", without importing its error classes. */
function isUniqueConstraintError(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}

/** Recompute the plan for today from scratch, discarding untouched tasks. */
export async function regenerateTodayPlan(userId: string) {
  return getOrCreateTodayPlan(userId, true);
}

/**
 * Load a plan the caller actually owns.
 * Scoping by id AND userId means a guessed id from another account resolves to
 * nothing rather than to somebody else's data.
 */
async function ownedPlan(userId: string, planId: string) {
  const plan = await prisma.dailyPlan.findFirst({
    where: { id: planId, userId },
    include: { tasks: true },
  });
  if (!plan) throw new Error("Plan not found");
  return plan;
}

/** Load a task the caller actually owns, via its parent plan. */
async function ownedTask(userId: string, taskId: string) {
  const task = await prisma.dailyTask.findFirst({
    where: { id: taskId, plan: { userId } },
    include: { question: true, plan: true },
  });
  if (!task) throw new Error("Task not found");
  return task;
}

export async function getSwapOptions(
  userId: string,
  planId: string,
  taskId: string,
  targetCategories?: string[],
  mode?: SwapRequest["mode"],
) {
  const plan = await ownedPlan(userId, planId);
  const task = plan.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error("Task not found");

  const [questions, opts] = await Promise.all([
    loadSchedulerQuestions(userId),
    schedulerOptions(userId),
  ]);

  const current = plan.tasks.map((t) => ({
    questionId: t.questionId,
    plannedMinutes: t.plannedMinutes,
  }));

  const candidates = findSwapCandidates(
    questions.filter((q) => q.id === task.questionId || !isRetired(q.id)),
    { current, replaceQuestionId: task.questionId, targetCategories, mode },
    { ...opts, dailyMinutes: plan.targetMinutes },
    10,
  );

  const otherMinutes = current
    .filter((c) => c.questionId !== task.questionId)
    .reduce((s, c) => s + c.plannedMinutes, 0);

  return {
    candidates,
    headroomMinutes: plan.targetMinutes - otherMinutes,
    outgoingQuestionId: task.questionId,
  };
}

export async function applySwap(
  userId: string,
  planId: string,
  taskId: string,
  newQuestionId: string,
) {
  const plan = await ownedPlan(userId, planId);
  const task = plan.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error("Task not found");
  if (task.status === "done") throw new Error("That task is already complete");

  if (plan.tasks.some((t) => t.questionId === newQuestionId)) {
    throw new Error("That question is already in today's plan");
  }

  const incoming = await prisma.question.findUnique({ where: { id: newQuestionId } });
  if (!incoming) throw new Error("Question not found");

  const current = plan.tasks.map((t) => ({
    questionId: t.questionId,
    plannedMinutes: t.plannedMinutes,
  }));

  // The budget guarantee is enforced here, not just in the UI.
  if (!swapKeepsBudget(current, task.questionId, incoming.estimatedMinutes, plan.targetMinutes)) {
    throw new Error(
      `That swap would push the day to over ${plan.targetMinutes} minutes. Pick a shorter alternative.`,
    );
  }

  await prisma.dailyTask.update({
    where: { id: taskId },
    data: {
      questionId: newQuestionId,
      plannedMinutes: incoming.estimatedMinutes,
      swapped: true,
      status: "pending",
      elapsedSeconds: 0,
      startedAt: null,
    },
  });

  const newTotal = current.reduce(
    (s, t) => s + (t.questionId === task.questionId ? incoming.estimatedMinutes : t.plannedMinutes),
    0,
  );
  await prisma.dailyPlan.update({ where: { id: planId }, data: { plannedMinutes: newTotal } });

  return findPlan(userId, plan.date, plan.track);
}

/** Record an attempt, update mastery and spaced repetition, close out the task. */
export async function completeTask(
  userId: string,
  taskId: string,
  outcome: Outcome,
  graded?: { verified: boolean; submission?: string },
) {
  const task = await ownedTask(userId, taskId);

  // Solve time comes from the server-side clock, not from whatever the browser
  // reports, so a reload or a closed tab cannot lose or fabricate it.
  const seconds = liveElapsedSeconds(task);

  const prior = (await prisma.userProgress.findUnique({
    where: progressKey(userId, task.questionId),
  })) ?? {
    ...EMPTY_PROGRESS,
    questionId: task.questionId,
  };

  const next = applyAttempt(
    {
      status: prior.status,
      attemptCount: prior.attemptCount,
      failedCount: prior.failedCount,
      hintUsedCount: prior.hintUsedCount,
      masteryScore: prior.masteryScore,
      totalSeconds: prior.totalSeconds,
      timesOverrun: prior.timesOverrun,
    },
    {
      outcome,
      seconds,
      estimatedMinutes: task.question.estimatedMinutes,
      verified: graded?.verified ?? false,
      // The clock is optional now. No time on it means untimed, not instant.
      timed: seconds > 0,
    },
  );

  const overran = seconds > task.question.estimatedMinutes * 60 * 1.5;

  await prisma.$transaction([
    prisma.userProgress.upsert({
      where: progressKey(userId, task.questionId),
      create: { userId, questionId: task.questionId, ...next },
      update: next,
    }),
    prisma.attempt.create({
      data: {
        userId,
        questionId: task.questionId,
        planId: task.planId,
        seconds,
        timed: seconds > 0,
        outcome,
        hintUsed: outcome === "minor_hint" || outcome === "major_hint",
        overrun: overran,
        verified: graded?.verified ?? false,
        submission: graded?.submission ?? null,
      },
    }),
    prisma.dailyTask.update({
      where: { id: taskId },
      data: {
        status: "done",
        outcome,
        elapsedSeconds: seconds,
        startedAt: null,
        completedAt: new Date(),
      },
    }),
  ]);

  // Mark the whole plan complete once every task is done.
  const remaining = await prisma.dailyTask.count({
    where: { planId: task.planId, status: { not: "done" } },
  });
  if (remaining === 0) {
    await prisma.dailyPlan.update({ where: { id: task.planId }, data: { status: "completed" } });
  }

  return { progress: next, overran: false };
}

/**
 * Timer model.
 *
 * `elapsedSeconds` holds accumulated time from finished run segments.
 * `startedAt` is when the CURRENT segment began, or null while paused.
 * So the live value is always:  elapsedSeconds + (startedAt ? now - startedAt : 0)
 *
 * Keeping the clock in the database rather than in React state means a reload,
 * a tab close, or navigating away mid-question no longer loses the time — which
 * matters, because the whole workflow is "leave this page and go solve".
 */
export function liveElapsedSeconds(task: { elapsedSeconds: number; startedAt: Date | null }): number {
  const running = task.startedAt ? Math.floor((Date.now() - task.startedAt.getTime()) / 1000) : 0;
  return task.elapsedSeconds + Math.max(0, running);
}

export async function startTask(userId: string, taskId: string) {
  const task = await ownedTask(userId, taskId);
  if (task.startedAt) return task; // already running; do not restart the segment

  return prisma.dailyTask.update({
    where: { id: taskId },
    data: { status: "in_progress", startedAt: new Date() },
  });
}

/** Close the current run segment, folding its time into the accumulated total. */
export async function pauseTask(userId: string, taskId: string) {
  const task = await ownedTask(userId, taskId);
  if (!task.startedAt) return task; // already paused

  return prisma.dailyTask.update({
    where: { id: taskId },
    data: { elapsedSeconds: liveElapsedSeconds(task), startedAt: null },
  });
}

export async function skipTask(userId: string, taskId: string) {
  await ownedTask(userId, taskId);
  return prisma.dailyTask.update({
    where: { id: taskId },
    data: { status: "skipped", startedAt: null },
  });
}

/**
 * Record an attempt made OUTSIDE the daily plan — i.e. answering a question
 * directly from its own page.
 *
 * Previously this path recorded nothing, so solving a probability, statistics
 * or guesstimate question there left mastery at 0% and the status at "Not
 * started". Practice you actually did should always count.
 */
export async function recordPracticeAttempt(
  userId: string,
  questionId: string,
  outcome: Outcome,
  graded?: { verified: boolean; submission?: string },
) {
  const question = await prisma.question.findUnique({ where: { id: questionId } });
  if (!question) throw new Error("Question not found");

  const prior = (await prisma.userProgress.findUnique({
    where: progressKey(userId, questionId),
  })) ?? { ...EMPTY_PROGRESS, userId, questionId };

  const next = applyAttempt(
    {
      status: prior.status,
      attemptCount: prior.attemptCount,
      failedCount: prior.failedCount,
      hintUsedCount: prior.hintUsedCount,
      masteryScore: prior.masteryScore,
      totalSeconds: prior.totalSeconds,
      timesOverrun: prior.timesOverrun,
    },
    {
      outcome,
      // Untimed: the question page has no start/stop clock, so there is no
      // honest duration to record. Reporting "time since the tab opened" would
      // hand out speed bonuses and overrun penalties that mean nothing.
      seconds: 0,
      timed: false,
      estimatedMinutes: question.estimatedMinutes,
      verified: graded?.verified ?? false,
    },
  );

  await prisma.$transaction([
    prisma.userProgress.upsert({
      where: progressKey(userId, questionId),
      create: { userId, questionId, ...next },
      update: next,
    }),
    prisma.attempt.create({
      data: {
        userId,
        questionId,
        seconds: 0,
        timed: false,
        outcome,
        hintUsed: outcome === "minor_hint" || outcome === "major_hint",
        overrun: false,
        verified: graded?.verified ?? false,
        submission: graded?.submission ?? null,
      },
    }),
  ]);

  return { progress: next, overran: false };
}
