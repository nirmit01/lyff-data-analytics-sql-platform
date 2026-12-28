import { describe, expect, it } from "vitest";
import { withoutAlreadyScheduled } from "../src/lib/scheduler";
import { carryForward, stuckQuestionIds } from "../src/lib/plan-service";

/**
 * Regression cover for "I already solved that and it came back".
 *
 * A plan is generated per track, and each generation only knew what had been
 * solved BEFORE it ran — never what a sibling track had just scheduled. Since
 * SQL and statistics deliberately belong to several tracks, the same question
 * landed in two or three of one day's plans: real data had `stat-020` sitting
 * in Business Analyst, Data Science and Product Management on the same date.
 * Solve it in one, open another, and it is waiting there again.
 */

const q = (id: string) => ({ id });

describe("cross-track duplicate prevention", () => {
  it("drops questions another track already scheduled today", () => {
    const scoped = [q("sql-001"), q("sql-002"), q("stat-020")];
    const result = withoutAlreadyScheduled(scoped, new Set(["stat-020"]));

    expect(result.map((r) => r.id)).toEqual(["sql-001", "sql-002"]);
  });

  it("leaves the pool alone when nothing clashes", () => {
    const scoped = [q("sql-001"), q("sql-002")];
    expect(withoutAlreadyScheduled(scoped, new Set(["dsa-009"]))).toHaveLength(2);
  });

  it("yields rather than produce an empty day", () => {
    // A narrow Custom track can have its entire pool consumed by another
    // track. A repeated question is a far smaller failure than a blank plan,
    // so the exclusion gives way in that corner.
    const scoped = [q("sql-001"), q("sql-002")];
    const result = withoutAlreadyScheduled(scoped, new Set(["sql-001", "sql-002"]));

    expect(result.map((r) => r.id)).toEqual(["sql-001", "sql-002"]);
  });

  it("handles an empty pool without throwing", () => {
    expect(withoutAlreadyScheduled([], new Set(["sql-001"]))).toEqual([]);
  });
});

describe("carry-forward has a limit", () => {
  const plan = (...tasks: [string, string][]) => ({
    tasks: tasks.map(([questionId, status]) => ({ questionId, status })),
  });

  it("keeps carrying work that has not yet hit the limit", () => {
    // Two days running is a reminder, not a rut.
    const recent = [plan(["sql-001", "pending"]), plan(["sql-001", "pending"])];
    expect(stuckQuestionIds(recent).size).toBe(0);
  });

  it("releases a question carried unfinished three days running", () => {
    // Carrying forever means one skipped question pins a slot every day for
    // the rest of time — which is what "the same questions every day" was.
    const recent = [
      plan(["sql-001", "pending"], ["sql-002", "pending"]),
      plan(["sql-001", "pending"], ["sql-002", "done"]),
      plan(["sql-001", "pending"], ["sql-002", "pending"]),
    ];
    const stuck = stuckQuestionIds(recent);

    expect(stuck.has("sql-001")).toBe(true);
    // sql-002 was finished on one of those days, so its streak is broken.
    expect(stuck.has("sql-002")).toBe(false);
  });

  it("does not release anything before there is enough history", () => {
    // A new account has one or two plans; nothing should be given up yet.
    expect(stuckQuestionIds([plan(["sql-001", "pending"])]).size).toBe(0);
    expect(stuckQuestionIds([]).size).toBe(0);
  });

  it("ignores a question missing from an earlier day", () => {
    const recent = [
      plan(["sql-001", "pending"]),
      plan(["sql-009", "pending"]),
      plan(["sql-001", "pending"]),
    ];
    expect(stuckQuestionIds(recent).has("sql-001")).toBe(false);
  });
});

describe("an unfinished day does not become tomorrow", () => {
  type T = [id: string, status?: string, elapsedSeconds?: number];
  const day = (...tasks: T[]) => ({
    tasks: tasks.map(([questionId, status = "pending", elapsedSeconds = 0]) => ({
      questionId,
      status,
      elapsedSeconds,
    })),
  });

  it("brings back two questions and moves the rest to the back of the queue", () => {
    const { keep, rest } = carryForward([day(["a"], ["b"], ["c"], ["d"], ["e"])], new Set());
    expect(keep).toEqual(["a", "b"]);
    expect(rest).toEqual(["c", "d", "e"]);
  });

  it("prefers what you started, and skipped ones last", () => {
    const { keep } = carryForward(
      [day(["skipped", "skipped"], ["untouched"], ["started", "pending", 90])],
      new Set(),
    );
    expect(keep).toEqual(["started", "untouched"]);
  });

  it("never brings back a solved question, wherever it was solved", () => {
    const { keep, rest } = carryForward(
      [day(["a", "done"], ["b"], ["c"]), day(["d"], ["b"])],
      new Set(["b", "d"]),
    );
    expect(keep).toEqual(["c"]);
    expect(rest).toEqual([]);
  });

  it("still remembers what it showed you a few days ago", () => {
    const { rest } = carryForward([day(["a"], ["b"]), day(["c"]), day(["d"])], new Set());
    expect(rest).toEqual(["c", "d"]);
  });

  it("gives up a question carried three days running", () => {
    const { keep, rest } = carryForward([day(["a"], ["b"]), day(["a"]), day(["a"])], new Set());
    expect(keep).toEqual(["b"]);
    expect(rest).toEqual(["a"]);
  });
});
