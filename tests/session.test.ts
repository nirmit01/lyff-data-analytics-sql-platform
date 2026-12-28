import { describe, expect, it } from "vitest";
import { nextOpenId, outcomeForCorrect } from "../src/lib/session";
import { parseSchema } from "../src/lib/sql-schema";
import { PRACTICE_DDL } from "../src/lib/practice-schema";
import { SOLVED_STATUSES } from "../src/lib/plan-service";
import { applyAttempt, EMPTY_PROGRESS } from "../src/lib/mastery";

describe("moving through a session", () => {
  const tasks = [
    { id: "a", status: "done" },
    { id: "b", status: "pending" },
    { id: "c", status: "skipped" },
    { id: "d", status: "in_progress" },
  ];

  it("goes to the next open question, passing finished and skipped ones", () => {
    expect(nextOpenId(tasks, "b")).toBe("d");
  });

  it("wraps round so an earlier question is not stranded", () => {
    expect(nextOpenId(tasks, "d")).toBe("b");
  });

  it("returns null when nothing else is open", () => {
    expect(nextOpenId([{ id: "a", status: "done" }, { id: "b", status: "pending" }], "b")).toBeNull();
  });
});

describe("what a correct answer counts as", () => {
  it("reflects what was actually revealed", () => {
    expect(outcomeForCorrect({ hint: false, answer: false })).toBe("independent");
    expect(outcomeForCorrect({ hint: true, answer: false })).toBe("minor_hint");
    expect(outcomeForCorrect({ hint: true, answer: true })).toBe("major_hint");
  });
});

describe("finishing without a timer", () => {
  it("does not award a speed bonus for zero seconds", () => {
    // Questions can now be marked done without pressing Start. Zero seconds
    // must not read as "solved in no time".
    const next = applyAttempt(EMPTY_PROGRESS, {
      outcome: "independent",
      seconds: 0,
      timed: false,
      estimatedMinutes: 10,
    });
    expect(next.status).not.toBe("solved_quickly");
  });
});

describe("the schema browser", () => {
  const tables = parseSchema(PRACTICE_DDL);
  const byName = new Map(tables.map((t) => [t.name, t]));

  it("lists every table the practice database creates", () => {
    expect(tables.length).toBe(PRACTICE_DDL.match(/CREATE TABLE/g)!.length);
    // The session screen used to show a hand-written list missing these.
    for (const name of ["refunds", "user_profiles", "inventory"]) expect(byName.has(name)).toBe(true);
  });

  it("keeps NUMERIC(10,2) as one column", () => {
    const amount = byName.get("orders")!.columns.find((c) => c.name === "amount");
    expect(amount?.type).toBe("numeric");
    expect(byName.get("orders")!.columns.map((c) => c.name)).not.toContain("2)");
  });
});

describe("what counts as solved", () => {
  const status = (outcome: "independent" | "minor_hint" | "major_hint" | "unsolved", masteryScore = 0) =>
    applyAttempt(
      { ...EMPTY_PROGRESS, masteryScore },
      { outcome, seconds: 0, timed: false, estimatedMinutes: 15 },
    ).status;

  it("retires a question you solved, with or without a small hint", () => {
    expect(SOLVED_STATUSES).toContain(status("independent"));
    expect(SOLVED_STATUSES).toContain(status("minor_hint"));
  });

  it("brings back a question you needed the answer for", () => {
    expect(SOLVED_STATUSES).not.toContain(status("major_hint"));
    expect(SOLVED_STATUSES).not.toContain(status("major_hint", 95));
    expect(SOLVED_STATUSES).not.toContain(status("unsolved"));
  });
});
