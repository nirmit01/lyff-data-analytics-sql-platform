import { describe, expect, it } from "vitest";
import { withoutAlreadyScheduled } from "../src/lib/scheduler";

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
