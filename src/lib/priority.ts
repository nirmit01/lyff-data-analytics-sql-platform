import { CATEGORY_ORDER, TRACK_CATEGORIES } from "../data/types";

/**
 * What order a day is worked through.
 *
 * Topics run from most to least asked in that track's interviews, so if you
 * stop early you have still done the part that counts. Within a topic it goes
 * easy to hard, which keeps a warm-up without burying SQL under a guesstimate.
 * Hard questions are then kept apart, moving as little as possible.
 */

/**
 * The topics given, most important for the track first.
 *
 * Custom mixes tracks, so each topic ranks as highly as it does in the track
 * where it matters most.
 */
export function byPriority<T extends string>(track: string | undefined, categories: readonly T[]): T[] {
  return [...categories].sort((a, b) => topicRank(track, a) - topicRank(track, b));
}

export function topicRank(track: string | undefined, category: string): number {
  const own: string[] = TRACK_CATEGORIES[track as keyof typeof TRACK_CATEGORIES] ?? [];
  const tieBreak = (CATEGORY_ORDER as string[]).indexOf(category) / 100;
  if (own.length > 0) {
    const at = own.indexOf(category);
    return at >= 0 ? at : own.length + tieBreak;
  }
  const best = Object.values(TRACK_CATEGORIES)
    .map((list) => (list as string[]).indexOf(category))
    .filter((i) => i >= 0);
  return (best.length > 0 ? Math.min(...best) : CATEGORY_ORDER.length) + tieBreak;
}

type Sortable = { id: string; category: string; difficulty: string; frequencyScore: number };

const DIFFICULTY_RANK: Record<string, number> = { Easy: 0, Medium: 1, Hard: 2 };

/** Sorts anything that carries a question into the order above. */
export function sessionOrder<T extends { question: Sortable }>(
  track: string | undefined,
  tasks: readonly T[],
): T[] {
  const sorted = [...tasks].sort(
    ({ question: a }, { question: b }) =>
      topicRank(track, a.category) - topicRank(track, b.category) ||
      (DIFFICULTY_RANK[a.difficulty] ?? 1) - (DIFFICULTY_RANK[b.difficulty] ?? 1) ||
      b.frequencyScore - a.frequencyScore ||
      a.id.localeCompare(b.id),
  );
  return spaceOutHard(sorted);
}

/**
 * Puts something easier between Hard questions wherever there is enough of it.
 *
 * Walks the day in order and steps out of it only when it has to: to avoid a
 * second Hard in a row, or to use a Hard one now because too few easier
 * questions are left to separate the rest. The opener never moves, so the day
 * still starts on the track's top topic.
 */
function spaceOutHard<T extends { question: Sortable }>(sorted: T[]): T[] {
  const isHard = (t: T) => t.question.difficulty === "Hard";
  const left = [...sorted];
  const out = left.splice(0, 1);

  while (left.length > 0) {
    const hard = left.filter(isHard).length;
    const easier = left.length - hard;
    const afterHard = isHard(out[out.length - 1]);

    let next = 0;
    if (afterHard && easier > 0) next = left.findIndex((t) => !isHard(t));
    else if (!afterHard && hard > easier) next = left.findIndex(isHard);
    out.push(...left.splice(next, 1));
  }
  return out;
}
