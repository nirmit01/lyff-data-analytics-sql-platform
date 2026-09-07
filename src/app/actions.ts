"use server";

import { revalidatePath } from "next/cache";
import { prisma, getSettings } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  applySwap,
  completeTask,
  getSwapOptions,
  pauseTask,
  recordPracticeAttempt,
  regenerateTodayPlan,
  skipTask,
  startTask,
} from "@/lib/plan-service";
import type { Outcome } from "@/lib/mastery";
import { CATEGORIES, TRACKS } from "@/data/types";

function refresh() {
  revalidatePath("/");
  revalidatePath("/today");
  revalidatePath("/progress");
  revalidatePath("/patterns");
  revalidatePath("/review");
}

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export async function regeneratePlanAction(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await regenerateTodayPlan(user.id);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not regenerate the plan" };
  }
}

/** Swap alternatives, hydrated with titles and topic names for display. */
export async function swapOptionsDetailedAction(
  planId: string,
  taskId: string,
  targetCategories?: string[],
  mode?: "similar" | "easier" | "harder" | "shorter",
) {
  try {
    const user = await requireUser();
    const result = await getSwapOptions(user.id, planId, taskId, targetCategories, mode);
    const ids = result.candidates.map((c) => c.question.id);
    const details = await prisma.question.findMany({
      where: { id: { in: ids } },
      include: { topic: true, source: true, companies: { include: { company: true } } },
    });
    const byId = new Map(details.map((d) => [d.id, d]));

    return {
      ok: true as const,
      data: {
        headroomMinutes: result.headroomMinutes,
        candidates: result.candidates.map((c) => {
          const d = byId.get(c.question.id);
          return {
            id: c.question.id,
            title: d?.title ?? c.question.id,
            category: c.question.category,
            topicName: d?.topic.name ?? c.question.topic,
            pattern: c.question.pattern,
            difficulty: c.question.difficulty,
            estimatedMinutes: c.question.estimatedMinutes,
            sourceName: d?.source?.name ?? null,
            companies: d?.companies.map((x) => x.company.name) ?? [],
            priority: c.priority,
            similarity: c.similarity,
            reason: c.reason,
          };
        }),
      },
    };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Could not load alternatives" };
  }
}

export async function applySwapAction(
  planId: string,
  taskId: string,
  questionId: string,
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await applySwap(user.id, planId, taskId, questionId);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Swap failed" };
  }
}

export async function startTaskAction(taskId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await startTask(user.id, taskId);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not start the task" };
  }
}

/**
 * Solve time is read from the server-side clock inside completeTask, not passed
 * in from the browser — so a reload cannot lose it and a client cannot fake it.
 */
export async function completeTaskAction(
  taskId: string,
  outcome: Outcome,
  graded?: { verified: boolean; submission?: string },
): Promise<ActionResult<{ mastery: number; overran: boolean }>> {
  try {
    const user = await requireUser();
    const { progress, overran } = await completeTask(user.id, taskId, outcome, graded);
    refresh();
    return { ok: true, data: { mastery: progress.masteryScore, overran } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not record the attempt" };
  }
}

export async function pauseTaskAction(taskId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await pauseTask(user.id, taskId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not pause the timer" };
  }
}

export async function skipTaskAction(taskId: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    await skipTask(user.id, taskId);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not skip the task" };
  }
}

export type SettingsInput = {
  dailyMinutes: number;
  difficultyMode: string;
  targetRole: string;
  targetCompanies: string[];
  /** Categories the daily plan may draw from. Empty means everything. */
  focusCategories: string[];
};

/** Keep only real category names, so a hand-crafted payload cannot inject junk. */
function cleanCategories(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const valid = new Set<string>(CATEGORIES);
  return [...new Set(input.filter((c): c is string => typeof c === "string" && valid.has(c)))];
}

export async function saveSettingsAction(input: SettingsInput): Promise<ActionResult> {
  try {
    const allowedMinutes = [90, 120, 150, 180];
    if (!allowedMinutes.includes(input.dailyMinutes)) {
      return { ok: false, error: "Daily study time must be 90, 120, 150 or 180 minutes." };
    }
    const user = await requireUser();
    const current = await getSettings(user.id);
    const track = current.activeTrack || "Data Analyst";
    const categories = cleanCategories(input.focusCategories);

    // Save against the track being edited. Writing only the account-level field
    // meant a Custom user's choices were invisible to the planner, which then
    // treated "no per-track list" as "no restriction" and scheduled the very
    // topics they had just removed.
    let config: Record<string, unknown> = {};
    try {
      config = JSON.parse(current.trackConfig || "{}");
    } catch {
      config = {};
    }
    config[track] = { dailyMinutes: input.dailyMinutes, focusCategories: categories };

    await prisma.userSettings.update({
      where: { userId: user.id },
      data: {
        trackConfig: JSON.stringify(config),
        dailyMinutes: input.dailyMinutes,
        difficultyMode: input.difficultyMode,
        targetRole: input.targetRole,
        targetCompanies: JSON.stringify(input.targetCompanies),
        focusCategories: JSON.stringify(categories),
      },
    });
    revalidatePath("/settings");
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not save settings" };
  }
}

/**
 * Finish the welcome step: record the chosen topics and budget, and stamp
 * `onboardedAt` so it is never shown again.
 *
 * Today's plan is discarded on the way out, because it was generated before the
 * user said what they wanted in it.
 */
export async function completeOnboardingAction(input: {
  focusCategories: string[];
  dailyMinutes: number;
  track?: string;
}): Promise<ActionResult> {
  try {
    const allowedMinutes = [90, 120, 150, 180];
    if (!allowedMinutes.includes(input.dailyMinutes)) {
      return { ok: false, error: "Daily study time must be 90, 120, 150 or 180 minutes." };
    }
    const user = await requireUser();
    const settings = await getSettings(user.id);
    const track = (TRACKS as readonly string[]).includes(input.track ?? "")
      ? input.track!
      : settings.activeTrack || "Data Analyst";

    // Store the choice against the track it was made for, so configuring one
    // track does not silently reconfigure the other four.
    let config: Record<string, unknown> = {};
    try {
      config = JSON.parse(settings.trackConfig || "{}");
    } catch {
      config = {};
    }
    config[track] = {
      dailyMinutes: input.dailyMinutes,
      focusCategories: cleanCategories(input.focusCategories),
    };

    await prisma.userSettings.update({
      where: { userId: user.id },
      data: {
        activeTrack: track,
        trackConfig: JSON.stringify(config),
        // Kept in step so anything still reading the account-level values sees
        // what the user just chose rather than a stale default.
        dailyMinutes: input.dailyMinutes,
        focusCategories: JSON.stringify(cleanCategories(input.focusCategories)),
        onboardedAt: new Date(),
      },
    });
    // Build the new plan here, with one writer, rather than deleting it and
    // letting the dashboard and /today both race to regenerate it.
    await regenerateTodayPlan(user.id);
    revalidatePath("/");
    revalidatePath("/today");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not save your choices" };
  }
}

/**
 * Switch which track the app is showing.
 *
 * Only the pointer moves: every track keeps its own plan, progress and history,
 * so switching away and back returns you to exactly where you were.
 */
export async function setActiveTrackAction(track: string): Promise<ActionResult> {
  try {
    if (!(TRACKS as readonly string[]).includes(track)) {
      return { ok: false, error: "That is not a track." };
    }
    const user = await requireUser();
    await prisma.userSettings.update({
      where: { userId: user.id },
      data: { activeTrack: track },
    });
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not switch track" };
  }
}

export async function resetProgressAction(): Promise<ActionResult> {
  try {
    const user = await requireUser();
    // Scoped to the caller: resetting your own progress must never touch anyone else's.
    await prisma.$transaction([
      prisma.attempt.deleteMany({ where: { userId: user.id } }),
      prisma.dailyTask.deleteMany({ where: { plan: { userId: user.id } } }),
      prisma.dailyPlan.deleteMany({ where: { userId: user.id } }),
      prisma.userProgress.deleteMany({ where: { userId: user.id } }),
    ]);
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not reset progress" };
  }
}

/**
 * Log an attempt made from a question's own page, outside the daily plan.
 * This is what makes practising a probability/statistics/guesstimate question
 * actually move mastery instead of silently doing nothing.
 */
export async function recordPracticeAttemptAction(
  questionId: string,
  outcome: Outcome,
  graded?: { verified: boolean; submission?: string },
): Promise<ActionResult<{ mastery: number }>> {
  try {
    const user = await requireUser();
    const { progress } = await recordPracticeAttempt(user.id, questionId, outcome, graded);
    refresh();
    revalidatePath(`/question/${questionId}`);
    return { ok: true, data: { mastery: progress.masteryScore } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not record the attempt" };
  }
}
