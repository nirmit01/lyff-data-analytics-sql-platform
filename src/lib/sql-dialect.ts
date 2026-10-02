/**
 * MySQL translations for the Postgres-only syntax a solution still uses.
 *
 * The practice database is Postgres, so every stored solution has to run there
 * — that is what makes auto-grading possible. But interviews, and the LeetCode
 * study plan this bank follows, are overwhelmingly MySQL. Learning
 * `COUNT(*) FILTER (WHERE …)` and then reaching for it in an interview is a
 * bad trade.
 *
 * Most solutions were rewritten into SQL that runs on both. A handful cannot
 * be: MySQL has no `generate_series`, no `DATE_TRUNC`, and a different interval
 * literal. For those, this derives the MySQL form from the query itself rather
 * than relying on someone hand-writing a note per question and keeping 148 of
 * them in step with the SQL above them.
 */

export type DialectNote = {
  /** The Postgres construct, as it appears in the solution. */
  postgres: string;
  /** How the same thing is written in MySQL 8. */
  mysql: string;
  /** Why they differ, when that is not obvious. */
  why?: string;
};

type Rule = {
  test: RegExp;
  note: (sql: string) => DialectNote;
};

const RULES: Rule[] = [
  {
    test: /DATE_TRUNC\(\s*'(\w+)'/i,
    note: (sql) => {
      const unit = /DATE_TRUNC\(\s*'(\w+)'/i.exec(sql)?.[1] ?? "month";
      const fmt =
        unit === "year" ? "'%Y-01-01'" : unit === "day" ? "'%Y-%m-%d'" : "'%Y-%m-01'";
      return {
        postgres: `DATE_TRUNC('${unit}', col)`,
        mysql: `DATE_FORMAT(col, ${fmt})`,
        why: "MySQL has no DATE_TRUNC. DATE_FORMAT returns a string, so cast it back with DATE() if you need to sort or join on it as a date.",
      };
    },
  },
  {
    test: /generate_series/i,
    note: () => ({
      postgres: "generate_series(start, stop, INTERVAL '1 day')",
      mysql:
        "WITH RECURSIVE d AS (\n  SELECT start AS day\n  UNION ALL\n  SELECT day + INTERVAL 1 DAY FROM d WHERE day < stop\n)\nSELECT * FROM d",
      why: "MySQL has no set-returning function, so a date spine is built with a recursive CTE (MySQL 8+). Raise cte_max_recursion_depth for long ranges.",
    }),
  },
  {
    test: /INTERVAL\s+'(\d+)\s+(\w+)'/i,
    note: (sql) => {
      const m = /INTERVAL\s+'(\d+)\s+(\w+)'/i.exec(sql);
      const n = m?.[1] ?? "30";
      const unit = (m?.[2] ?? "days").replace(/s$/, "").toUpperCase();
      return {
        postgres: `INTERVAL '${n} ${unit.toLowerCase()}s'`,
        mysql: `INTERVAL ${n} ${unit}`,
        why: "MySQL takes the amount and unit as keywords rather than a quoted string, and the unit is singular.",
      };
    },
  },
  {
    test: /EXTRACT\(\s*DOW/i,
    note: () => ({
      postgres: "EXTRACT(DOW FROM col)",
      mysql: "DAYOFWEEK(col)",
      why: "The numbering differs as well as the name: Postgres counts Sunday as 0, MySQL's DAYOFWEEK counts it as 1.",
    }),
  },
  {
    test: /FILTER\s*\(\s*WHERE/i,
    note: () => ({
      postgres: "COUNT(*) FILTER (WHERE cond)",
      mysql: "SUM(CASE WHEN cond THEN 1 ELSE 0 END)",
      why: "FILTER is standard SQL that MySQL does not implement. The CASE form works in both.",
    }),
  },
  {
    test: /::/,
    note: () => ({
      postgres: "expr::date",
      mysql: "CAST(expr AS DATE)",
      why: "The :: shorthand is Postgres-only. CAST is standard and works everywhere.",
    }),
  },
  {
    test: /NULLS\s+(LAST|FIRST)/i,
    note: () => ({
      postgres: "ORDER BY col DESC NULLS LAST",
      mysql: "ORDER BY (col IS NULL), col DESC",
      why: "MySQL has no NULLS LAST. Sorting on the IS NULL test first puts the nulls where you want them, and works in both.",
    }),
  },
  {
    test: /\bILIKE\b/i,
    note: () => ({
      postgres: "col ILIKE '%pro%'",
      mysql: "LOWER(col) LIKE '%pro%'",
      why: "MySQL has no ILIKE; its default collation is already case-insensitive, so plain LIKE usually suffices. Lowering both sides is the portable version.",
    }),
  },
  {
    test: /SPLIT_PART/i,
    note: () => ({
      postgres: "SPLIT_PART(col, '@', 2)",
      mysql: "SUBSTRING_INDEX(col, '@', -1)",
      why: "Or the portable form used here: SUBSTRING(col FROM POSITION('@' IN col) + 1).",
    }),
  },
  {
    test: /INITCAP/i,
    note: () => ({
      postgres: "INITCAP(col)",
      mysql: "CONCAT(UPPER(LEFT(col, 1)), LOWER(SUBSTRING(col, 2)))",
      why: "MySQL has no INITCAP. The replacement capitalises only the first word, which is the usual intent anyway.",
    }),
  },
  {
    test: /REGEXP_REPLACE\([^)]*'g'\s*\)/i,
    note: () => ({
      postgres: "REGEXP_REPLACE(col, pattern, '', 'g')",
      mysql: "REGEXP_REPLACE(col, pattern, '')",
      why: "MySQL replaces every match by default; Postgres replaces only the first unless you pass the 'g' flag.",
    }),
  },
  {
    test: /\s~\s'/,
    note: () => ({
      postgres: "col ~ '[0-9]'",
      mysql: "col REGEXP '[0-9]'",
      why: "Same idea, different operator.",
    }),
  },
  {
    test: /\bLATERAL\b/i,
    note: () => ({
      postgres: "CROSS JOIN LATERAL (…)",
      mysql: "JOIN LATERAL (…) ON TRUE",
      why: "MySQL 8 supports LATERAL but always requires an ON clause, and it has no VALUES list — use a UNION ALL of SELECTs instead.",
    }),
  },
  {
    test: /CURRENT_DATE/i,
    note: () => ({
      postgres: "CURRENT_DATE - INTERVAL '30 days'",
      mysql: "CURDATE() - INTERVAL 30 DAY",
      why: "CURRENT_DATE works in both; only the interval arithmetic beside it changes.",
    }),
  },
];

/**
 * Every MySQL difference in one solution, in the order the rules are declared.
 *
 * Returns an empty array for a solution that already runs on both, which is
 * the majority — and the UI uses that emptiness to say so explicitly rather
 * than leaving the reader to wonder.
 */
export function mysqlNotesFor(sql: string | null | undefined): DialectNote[] {
  if (!sql) return [];
  return RULES.filter((r) => r.test.test(sql)).map((r) => r.note(sql));
}
