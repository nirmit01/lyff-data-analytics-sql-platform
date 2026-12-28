import { addDays } from "./clock";
import type { Outcome } from "./mastery";

/**
 * Outcomes that keep a streak going: the same ones that mark a question solved.
 * Giving up, or reading the full answer first, is practice but not a solve.
 */
export const STREAK_OUTCOMES: Outcome[] = ["independent", "minor_hint"];

/**
 * Runs of consecutive days with at least one solved question.
 *
 * `solvedDays` are yyyy-mm-dd keys in the user's own time zone, in any order.
 * Yesterday still counts as current, because today is not over yet. A whole day
 * without a solve puts it back to 0.
 */
export function streakFrom(solvedDays: string[], today: string): { current: number; longest: number } {
  const days = new Set(solvedDays);
  const runEndingOn = (day: string) => {
    let n = 0;
    while (days.has(addDays(day, -n))) n++;
    return n;
  };
  const longest = Math.max(
    0,
    ...[...days].filter((d) => !days.has(addDays(d, 1))).map((d) => runEndingOn(d)),
  );
  return { current: runEndingOn(days.has(today) ? today : addDays(today, -1)), longest };
}
