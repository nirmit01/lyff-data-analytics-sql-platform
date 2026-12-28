import { describe, expect, it } from "vitest";
import { STREAK_OUTCOMES, streakFrom } from "@/lib/streak";

const today = "2026-03-02";

describe("streak", () => {
  it("is 0 when nothing has been solved", () => {
    expect(streakFrom([], today)).toEqual({ current: 0, longest: 0 });
  });

  it("counts a day once, however many questions were solved", () => {
    expect(streakFrom([today, today, today], today)).toEqual({ current: 1, longest: 1 });
  });

  it("runs across a month end", () => {
    expect(streakFrom(["2026-02-27", "2026-02-28", "2026-03-01", today], today).current).toBe(4);
  });

  it("keeps yesterday's streak while today is still open", () => {
    expect(streakFrom(["2026-02-28", "2026-03-01"], today).current).toBe(2);
  });

  it("goes back to 0 after a full day without a solve, and remembers the best", () => {
    expect(streakFrom(["2026-02-26", "2026-02-27", "2026-02-28"], today)).toEqual({ current: 0, longest: 3 });
  });

  it("starts again from 1 after a gap", () => {
    expect(streakFrom(["2026-02-27", "2026-02-28", today], today)).toEqual({ current: 1, longest: 2 });
  });

  it("does not count giving up or reading the answer first", () => {
    expect(STREAK_OUTCOMES).toEqual(["independent", "minor_hint"]);
  });
});
