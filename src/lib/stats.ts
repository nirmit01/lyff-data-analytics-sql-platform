import { prisma } from "./db";
import {
  CATEGORY_CAPS,
  CATEGORY_ORDER,
  TRACKS,
  TRACK_CATEGORIES,
  type Category,
  type Track,
} from "@/data/types";
import { coveragePct, readinessScore, rollUpMastery } from "./mastery";
import { addDays, dateKey, startOfDay, userZone } from "./clock";
import { loadMasteryMaps } from "./plan-service";
import { questionsVisibleTo } from "./retired";

export type CategoryProgress = {
  category: string;
  solved: number;
  total: number;
  cap: number;
  mastery: number;
  attempted: number;
};

export async function categoryProgress(userId: string): Promise<CategoryProgress[]> {
  const rows = await prisma.question.findMany({
    where: questionsVisibleTo(userId),
    select: {
      category: true,
      progress: {
        where: { userId },
        select: { attemptCount: true, masteryScore: true, status: true },
      },
    },
  });

  const map = new Map<string, CategoryProgress & { masterySum: number }>();
  for (const r of rows) {
    const e =
      map.get(r.category) ??
      ({
        category: r.category,
        solved: 0,
        total: 0,
        cap: CATEGORY_CAPS[r.category as Category] ?? 0,
        mastery: 0,
        attempted: 0,
        masterySum: 0,
      } as CategoryProgress & { masterySum: number });

    e.total += 1;
    e.masterySum += r.progress[0]?.masteryScore ?? 0;
    if ((r.progress[0]?.attemptCount ?? 0) > 0) e.attempted += 1;
    const st = r.progress[0]?.status ?? "not_started";
    if (st === "solved" || st === "solved_quickly" || st === "solved_with_hint" || st === "mastered") {
      e.solved += 1;
    }
    map.set(r.category, e);
  }

  const rank = (c: string) => {
    const i = CATEGORY_ORDER.indexOf(c as Category);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  return [...map.values()]
    .map(({ masterySum, ...e }) => ({ ...e, mastery: e.total ? Math.round(masterySum / e.total) : 0 }))
    .sort((a, b) => rank(a.category) - rank(b.category));
}

export type TrackStats = {
  track: Track;
  categories: string[];
  solved: number;
  total: number;
  attempted: number;
  mastery: number;
  attemptsToday: number;
  secondsToday: number;
  attemptsThisWeek: number;
  secondsThisWeek: number;
};

/**
 * Progress split by track, cumulative plus today and the last seven days.
 *
 * Categories belong to both tracks where the skill genuinely serves both, so
 * these numbers are not meant to sum to the overall total — each track answers
 * "how ready am I for THIS interview", which is the question being asked.
 */
export async function trackPerformance(userId: string): Promise<TrackStats[]> {
  const zone = await userZone();
  const today = dateKey(new Date(), zone);
  const startOfToday = startOfDay(today, zone);
  const weekAgo = startOfDay(addDays(today, -6), zone);

  const [categories, recent] = await Promise.all([
    categoryProgress(userId),
    prisma.attempt.findMany({
      where: { userId, createdAt: { gte: weekAgo } },
      select: { seconds: true, timed: true, createdAt: true, question: { select: { category: true } } },
    }),
  ]);

  const byCategory = new Map(categories.map((c) => [c.category, c]));

  return TRACKS.map((track) => {
    const cats = TRACK_CATEGORIES[track];
    const rows = cats.map((c) => byCategory.get(c)).filter((r): r is CategoryProgress => !!r);

    const total = rows.reduce((s, r) => s + r.total, 0);
    const attemptsIn = recent.filter((a) => cats.includes(a.question.category as Category));
    const todayRows = attemptsIn.filter((a) => a.createdAt >= startOfToday);

    return {
      track,
      categories: cats,
      solved: rows.reduce((s, r) => s + r.solved, 0),
      total,
      attempted: rows.reduce((s, r) => s + r.attempted, 0),
      // Weighted by how much material each category holds, so a 3-question
      // category cannot swing the track's number as hard as a 200-question one.
      mastery: total
        ? Math.round(rows.reduce((s, r) => s + r.mastery * r.total, 0) / total)
        : 0,
      attemptsToday: todayRows.length,
      secondsToday: todayRows.reduce((s, a) => s + (a.timed ? a.seconds : 0), 0),
      attemptsThisWeek: attemptsIn.length,
      secondsThisWeek: attemptsIn.reduce((s, a) => s + (a.timed ? a.seconds : 0), 0),
    };
  });
}

/** Consecutive days, ending today or yesterday, on which at least one attempt was logged. */
export async function currentStreak(
  userId: string,
): Promise<{ current: number; longest: number; lastActive: string | null }> {
  const attempts = await prisma.attempt.findMany({
    where: { userId },
    select: { createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  if (attempts.length === 0) return { current: 0, longest: 0, lastActive: null };

  const zone = await userZone();
  const days = [...new Set(attempts.map((a) => dateKey(a.createdAt, zone)))].sort().reverse();
  const today = dateKey(new Date(), zone);
  const yesterday = addDays(today, -1);

  let current = 0;
  if (days[0] === today || days[0] === yesterday) {
    current = 1;
    for (let i = 1; i < days.length; i++) {
      const prev = new Date(days[i - 1] + "T00:00:00");
      const cur = new Date(days[i] + "T00:00:00");
      if ((prev.getTime() - cur.getTime()) / 86_400_000 === 1) current++;
      else break;
    }
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1] + "T00:00:00");
    const cur = new Date(days[i] + "T00:00:00");
    if ((prev.getTime() - cur.getTime()) / 86_400_000 === 1) run++;
    else run = 1;
    longest = Math.max(longest, run);
  }

  return { current, longest, lastActive: days[0] };
}

export type Overview = {
  categories: CategoryProgress[];
  totalSolved: number;
  totalQuestions: number;
  totalSeconds: number;
  attempts: number;
  avgSolveSeconds: number;
  overruns: number;
  streak: { current: number; longest: number; lastActive: string | null };
  readiness: number;
  weakestTopics: { key: string; label: string; mastery: number; coverage: number }[];
  patterns: { key: string; label: string; mastery: number; coverage: number; total: number; attempted: number }[];
};

export async function overview(userId: string): Promise<Overview> {
  const [categories, streak, mastery, attemptAgg, attemptCount, overrunCount] = await Promise.all([
    categoryProgress(userId),
    currentStreak(userId),
    loadMasteryMaps(userId),
    // Only timed attempts have a real duration, so untimed practice must not
    // drag the average down or inflate total study time.
    prisma.attempt.aggregate({
      where: { userId, timed: true },
      _sum: { seconds: true },
      _avg: { seconds: true },
    }),
    prisma.attempt.count({ where: { userId } }),
    prisma.attempt.count({ where: { userId, overrun: true } }),
  ]);

  const categoryMastery: Record<string, number> = {};
  for (const c of categories) categoryMastery[c.category] = c.mastery;

  const patterns = mastery.patterns.map((p) => ({
    key: p.key,
    label: p.label,
    mastery: p.mastery,
    coverage: coveragePct(p),
    total: p.total,
    attempted: p.attempted,
  }));

  return {
    categories,
    totalSolved: categories.reduce((s, c) => s + c.solved, 0),
    totalQuestions: categories.reduce((s, c) => s + c.total, 0),
    totalSeconds: attemptAgg._sum.seconds ?? 0,
    attempts: attemptCount,
    avgSolveSeconds: Math.round(attemptAgg._avg.seconds ?? 0),
    overruns: overrunCount,
    streak,
    readiness: readinessScore(
      categoryMastery,
      mastery.patterns.map((p) => p.mastery),
    ),
    weakestTopics: mastery.topics
      .slice(0, 8)
      .map((t) => ({ key: t.key, label: t.label, mastery: t.mastery, coverage: coveragePct(t) })),
    patterns,
  };
}

export type NextTopic = {
  key: string;
  label: string;
  category: string;
  attempted: number;
  total: number;
};

/**
 * What to work on next among the given categories: topics you have tried and
 * found hard, then ones you have not opened.
 *
 * "Hard" is judged on the questions you attempted. Topic mastery counts every
 * unopened question as zero, so ranking on it alone would call a topic weak for
 * being large.
 */
export async function topicsToWorkOn(
  userId: string,
  categories: string[],
  take = 5,
): Promise<NextTopic[]> {
  const [maps, topics] = await Promise.all([
    loadMasteryMaps(userId),
    prisma.topic.findMany({
      where: { category: { in: categories } },
      select: { slug: true, category: true, weight: true },
    }),
  ]);
  const bySlug = new Map(topics.map((t) => [t.slug, t]));
  const rows = maps.topics.flatMap((t) => {
    const topic = bySlug.get(t.key);
    if (!topic) return [];
    const level = t.attempted > 0 ? (t.mastery * t.total) / t.attempted : null;
    return [{ ...t, ...topic, level }];
  });

  const hard = rows.filter((t) => t.level !== null && t.level < 60).sort((a, b) => a.level! - b.level!);
  const untouched = rows.filter((t) => t.level === null).sort((a, b) => b.weight - a.weight);
  return [...hard, ...untouched].slice(0, take).map((t) => ({
    key: t.key,
    label: t.label,
    category: t.category,
    attempted: t.attempted,
    total: t.total,
  }));
}

export type WeeklyReview = {
  weekStart: string;
  weekEnd: string;
  totalSeconds: number;
  byCategory: { category: string; count: number }[];
  outcomes: Record<string, number>;
  /** Answers per day, oldest first, including days with none. */
  days: { date: string; count: number }[];
  daysActive: number;
  planned: number;
  completed: number;
};

/** Rolling 7-day review, used to seed next week's emphasis. */
export async function weeklyReview(userId: string, weeksAgo = 0): Promise<WeeklyReview> {
  const zone = await userZone();
  const weekEnd = addDays(dateKey(new Date(), zone), -7 * weeksAgo);
  const weekStart = addDays(weekEnd, -6);

  const attempts = await prisma.attempt.findMany({
    where: { userId, createdAt: { gte: startOfDay(weekStart, zone), lt: startOfDay(addDays(weekEnd, 1), zone) } },
    include: { question: { select: { category: true } } },
  });

  const byCategory = new Map<string, number>();
  const outcomes: Record<string, number> = {};
  let totalSeconds = 0;
  const perDay = new Map<string, number>();

  for (const a of attempts) {
    byCategory.set(a.question.category, (byCategory.get(a.question.category) ?? 0) + 1);
    outcomes[a.outcome] = (outcomes[a.outcome] ?? 0) + 1;
    if (a.timed) totalSeconds += a.seconds;
    const day = dateKey(a.createdAt, zone);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }

  const plans = await prisma.dailyPlan.findMany({
    where: { userId, date: { gte: weekStart, lte: weekEnd } },
    include: { tasks: true },
  });

  return {
    weekStart,
    weekEnd,
    totalSeconds,
    byCategory: [...byCategory.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    outcomes,
    days: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      return { date, count: perDay.get(date) ?? 0 };
    }),
    daysActive: perDay.size,
    planned: plans.reduce((s, p) => s + p.tasks.length, 0),
    completed: plans.reduce((s, p) => s + p.tasks.filter((t) => t.status === "done").length, 0),
  };
}

/** Per-pattern coverage table for the DSA pattern dashboard. */
export async function patternCoverage(userId: string) {
  const rows = await prisma.question.findMany({
    where: { category: "DSA", pattern: { not: null } },
    select: {
      pattern: true,
      topic: { select: { slug: true, name: true } },
      progress: { where: { userId }, select: { masteryScore: true, attemptCount: true } },
    },
  });

  const byTopic = rollUpMastery(
    rows.map((r) => ({
      key: r.topic.slug,
      label: r.topic.name,
      mastery: r.progress[0]?.masteryScore ?? 0,
      attempted: (r.progress[0]?.attemptCount ?? 0) > 0,
    })),
  );

  const byPattern = rollUpMastery(
    rows.map((r) => ({
      key: r.pattern!,
      label: r.pattern!,
      mastery: r.progress[0]?.masteryScore ?? 0,
      attempted: (r.progress[0]?.attemptCount ?? 0) > 0,
    })),
  );

  return {
    topics: byTopic.map((t) => ({ ...t, coverage: coveragePct(t) })),
    patterns: byPattern.map((p) => ({ ...p, coverage: coveragePct(p) })),
  };
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}
