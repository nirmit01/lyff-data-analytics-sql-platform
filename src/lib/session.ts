/**
 * The decisions behind the session screen, kept free of React and Prisma so
 * they can be tested directly.
 */

import type { Outcome } from "./mastery";

/**
 * What a CORRECT auto-graded answer counts as, given what was revealed first.
 *
 * Derived from what actually happened on screen, replacing the old "I looked at
 * a hint" checkbox that relied on remembering to tick it.
 */
export function outcomeForCorrect(seen: { hint: boolean; answer: boolean }): Outcome {
  if (seen.answer) return "major_hint";
  if (seen.hint) return "minor_hint";
  return "independent";
}

export const isOpenTask = (t: { status: string }) => t.status !== "done" && t.status !== "skipped";

/**
 * The next question still to do, looking forward from `currentId` and wrapping
 * round, so skipping about does not strand the earlier ones. Null when the
 * session is finished.
 */
export function nextOpenId(
  tasks: { id: string; status: string }[],
  currentId: string | null,
): string | null {
  const from = tasks.findIndex((t) => t.id === currentId);
  const ordered = [...tasks.slice(from + 1), ...tasks.slice(0, from + 1)];
  return ordered.find((t) => t.id !== currentId && isOpenTask(t))?.id ?? null;
}
