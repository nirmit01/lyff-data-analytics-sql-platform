import { describe, expect, it } from "vitest";
import { searchAll, searchRank } from "@/lib/search";

const items = [
  { title: "Rank customers by spend", body: "Use a window function over total spend." },
  { title: "Window functions explained", body: "ROW_NUMBER, RANK and friends." },
  { title: "Bayes and rare diseases", body: "A test is 90% accurate." },
];

describe("search", () => {
  it("ignores case, whichever side has the capitals", () => {
    expect(searchAll(items, "WINDOW FUNCTION")).toHaveLength(2);
    expect(searchAll(items, "bayes")).toHaveLength(1);
  });

  it("puts title matches ahead of body matches", () => {
    expect(searchAll(items, "window function")[0].title).toBe("Window functions explained");
  });

  it("needs every word, in any order and any field", () => {
    expect(searchRank(items[0], "spend window")).toBe(1);
    expect(searchRank(items[0], "spend tableau")).toBe(0);
  });

  it("matches nothing for an empty query", () => {
    expect(searchAll(items, "   ")).toEqual([]);
  });
});
