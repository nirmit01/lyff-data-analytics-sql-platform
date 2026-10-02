import { describe, expect, it } from "vitest";
import { mysqlNotesFor } from "../src/lib/sql-dialect";

/**
 * The practice database is Postgres, so solutions must run there to be
 * auto-graded — but interviews are overwhelmingly MySQL, and learning
 * `COUNT(*) FILTER (WHERE …)` then reaching for it in an interview is a bad
 * trade. These notes are derived from the query rather than hand-written per
 * question, so they cannot drift out of step with the SQL above them.
 */

describe("MySQL translation notes", () => {
  it("says nothing about a query that already runs on both", () => {
    const portable = `SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;`;
    expect(mysqlNotesFor(portable)).toEqual([]);
  });

  it("translates DATE_TRUNC, carrying the unit through", () => {
    const [note] = mysqlNotesFor("SELECT DATE_TRUNC('month', order_date) FROM orders;");
    expect(note.mysql).toContain("DATE_FORMAT");
    expect(note.mysql).toContain("%Y-%m-01");

    const [yearly] = mysqlNotesFor("SELECT DATE_TRUNC('year', order_date) FROM orders;");
    expect(yearly.mysql).toContain("%Y-01-01");
  });

  it("converts an interval literal to keywords and a singular unit", () => {
    const [note] = mysqlNotesFor("WHERE d >= CURRENT_DATE - INTERVAL '30 days'");
    const interval = mysqlNotesFor("WHERE d >= x - INTERVAL '30 days'")[0];
    expect(interval.mysql).toBe("INTERVAL 30 DAY");
    expect(note).toBeDefined();
  });

  it("flags the day-of-week numbering difference, not just the name", () => {
    const [note] = mysqlNotesFor("SELECT EXTRACT(DOW FROM order_date) FROM orders;");
    expect(note.mysql).toContain("DAYOFWEEK");
    expect(note.why).toMatch(/Sunday/);
  });

  it("offers a recursive CTE for generate_series", () => {
    const [note] = mysqlNotesFor("SELECT generate_series(a, b, INTERVAL '1 day');");
    expect(note.mysql).toContain("WITH RECURSIVE");
  });

  it("reports every difference present, not only the first", () => {
    const messy = `SELECT DATE_TRUNC('month', d) AS m,
       COUNT(*) FILTER (WHERE status = 'x') AS n
FROM t
WHERE d >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY m DESC NULLS LAST;`;
    const kinds = mysqlNotesFor(messy).map((n) => n.postgres);

    expect(kinds.length).toBeGreaterThanOrEqual(4);
    expect(kinds.some((k) => k.includes("DATE_TRUNC"))).toBe(true);
    expect(kinds.some((k) => k.includes("FILTER"))).toBe(true);
    expect(kinds.some((k) => k.includes("NULLS LAST"))).toBe(true);
  });

  it("handles a missing solution without throwing", () => {
    expect(mysqlNotesFor(null)).toEqual([]);
    expect(mysqlNotesFor(undefined)).toEqual([]);
    expect(mysqlNotesFor("")).toEqual([]);
  });
});
