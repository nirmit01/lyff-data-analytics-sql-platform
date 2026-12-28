import { describe, expect, it } from "vitest";
import { focusFor } from "@/lib/plan-service";

describe("topics for a track", () => {
  it("uses the track's own list when it has one", () => {
    const saved = { "Data Science": { focusCategories: ["DSA"] } };
    expect(focusFor(saved, "Data Science", ["SQL"])).toEqual(["DSA"]);
  });

  it("does not hand one track another track's topics", () => {
    const saved = { "Data Analyst": { focusCategories: ["SQL", "Excel"] } };
    expect(focusFor(saved, "Data Science", ["SQL", "Excel"])).toEqual([]);
  });

  it("still honours the list on accounts from before tracks", () => {
    expect(focusFor({}, "Data Analyst", ["SQL"])).toEqual(["SQL"]);
  });
});
