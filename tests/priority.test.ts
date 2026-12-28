import { describe, expect, it } from "vitest";
import { byPriority, sessionOrder } from "../src/lib/priority";
import { generatePlan, type SchedulerQuestion } from "../src/lib/scheduler";
import { ALL_QUESTIONS, TOPICS } from "../src/data";
import { TRACK_CATEGORIES, TRACKS } from "../src/data/types";

const weight = new Map(TOPICS.map((t) => [t.slug, t.weight]));

function bank(track: keyof typeof TRACK_CATEGORIES, solved: Set<string>): SchedulerQuestion[] {
  return ALL_QUESTIONS.filter((q) => TRACK_CATEGORIES[track].includes(q.category)).map((q) => ({
    id: q.id,
    category: q.category,
    topic: q.topic,
    topicWeight: weight.get(q.topic) ?? 50,
    pattern: q.pattern ?? null,
    difficulty: q.difficulty,
    estimatedMinutes: q.estimatedMinutes,
    frequencyScore: q.frequencyScore,
    patternValue: q.patternValue,
    conceptCoverage: q.conceptCoverage ?? 50,
    companies: q.companyTags ?? [],
    status: solved.has(q.id) ? "solved" : "not_started",
    masteryScore: 0,
    attemptCount: 0,
    failedCount: 0,
    timesOverrun: 0,
    lastAttemptAt: null,
    nextReviewAt: null,
  }));
}

/** Two weeks of days, solving everything as it comes. */
function fortnight(track: keyof typeof TRACK_CATEGORIES, dailyMinutes: number) {
  const solved = new Set<string>();
  return Array.from({ length: 14 }, (_, i) => {
    const plan = generatePlan(bank(track, solved), {
      dailyMinutes,
      minMinutes: Math.min(120, Math.round(dailyMinutes * 0.8)),
      difficultyMode: "balanced",
      targetCompanies: [],
      today: new Date(2026, 7, 1 + i),
      patternMastery: {},
      topicMastery: {},
      track,
      turn: i,
    });
    for (const t of plan.tasks) solved.add(t.question.id);
    return plan.tasks.map((t) => t.question);
  });
}

const task = (id: string, category: string, difficulty: string, frequencyScore = 50) => ({
  question: { id, category, difficulty, frequencyScore },
});
const ids = (tasks: { question: { id: string } }[]) => tasks.map((t) => t.question.id);

describe("the order of a day", () => {
  it("puts SQL first for a data analyst, even when it is the hardest question", () => {
    const day = [
      task("guess", "Guesstimate", "Easy"),
      task("stats", "Statistics", "Easy"),
      task("sql", "SQL", "Hard"),
      task("excel", "Excel", "Easy"),
    ];
    expect(ids(sessionOrder("Data Analyst", day))).toEqual(["sql", "stats", "excel", "guess"]);
  });

  it("goes easy to hard inside a topic, then most asked first", () => {
    const day = [
      task("hard", "SQL", "Hard", 99),
      task("rare", "SQL", "Easy", 40),
      task("common", "SQL", "Easy", 90),
      task("medium", "SQL", "Medium"),
    ];
    expect(ids(sessionOrder("Data Analyst", day))).toEqual(["common", "rare", "medium", "hard"]);
  });

  it("puts something easier between Hard questions, moving as little as it can", () => {
    const day = [
      task("sql-m", "SQL", "Medium"),
      task("sql-h", "SQL", "Hard"),
      task("python-h", "Python", "Hard"),
      task("bi-e", "Power BI", "Easy"),
      task("stats-m", "Statistics", "Medium"),
    ];
    expect(ids(sessionOrder("Data Analyst", day))).toEqual([
      "sql-m",
      "sql-h",
      "bi-e",
      "python-h",
      "stats-m",
    ]);
  });

  it("looks ahead, so Hard questions do not pile up at the end", () => {
    const day = [
      task("sql-e", "SQL", "Easy"),
      task("python-e", "Python", "Easy"),
      task("case-h", "Root Cause", "Hard"),
      task("prob-h", "Probability", "Hard"),
    ];
    expect(ids(sessionOrder("Data Analyst", day))).toEqual([
      "sql-e",
      "case-h",
      "python-e",
      "prob-h",
    ]);
  });

  it("keeps every question when a day is mostly or entirely Hard", () => {
    const day = ["SQL", "Python", "Excel", "Statistics"].map((c) => task(c, c, "Hard"));
    expect(ids(sessionOrder("Data Analyst", day))).toEqual(["SQL", "Python", "Statistics", "Excel"]);
    expect(sessionOrder("Data Analyst", [])).toEqual([]);
  });

  it("orders the same questions differently for different tracks", () => {
    const day = [task("sql", "SQL", "Easy"), task("stats", "Statistics", "Easy")];
    expect(ids(sessionOrder("Data Analyst", day))).toEqual(["sql", "stats"]);
    expect(ids(sessionOrder("Product Management", day))).toEqual(["stats", "sql"]);
  });

  it("ranks a Custom topic by the track where it matters most", () => {
    expect(byPriority("Custom", ["Guesstimate", "Probability", "SQL", "Excel"])).toEqual([
      "SQL",
      "Excel",
      "Guesstimate",
      "Probability",
    ]);
  });

  it("does not reorder the array it was given", () => {
    const day = [task("a", "Excel", "Easy"), task("b", "SQL", "Easy")];
    sessionOrder("Data Analyst", day);
    expect(ids(day)).toEqual(["a", "b"]);
  });
});

describe("the track's top topic", () => {
  for (const track of TRACKS.filter((t) => t !== "Custom")) {
    const top = TRACK_CATEGORIES[track][0];
    for (const minutes of [90, 150]) {
      it(`${top} opens every ${minutes}-minute ${track} day`, () => {
        for (const day of fortnight(track, minutes)) expect(day[0].category).toBe(top);
      });
    }
  }

  it("gets a third question on a 150-minute Data Analyst day", () => {
    for (const day of fortnight("Data Analyst", 150)) {
      expect(day.filter((q) => q.category === "SQL")).toHaveLength(3);
    }
  });

  it("never puts two Hard questions together on a balanced day", () => {
    for (const track of TRACKS.filter((t) => t !== "Custom")) {
      for (const minutes of [90, 120, 150, 180]) {
        fortnight(track, minutes).forEach((day, i) => {
          const pairs = day.filter((q, j) => q.difficulty === "Hard" && day[j + 1]?.difficulty === "Hard");
          expect(pairs.length, `${track}, ${minutes} minutes, day ${i + 1}`).toBe(0);
        });
      }
    }
  });

  it("is not squeezed down to Easy questions when time is short", () => {
    const sql = fortnight("Data Analyst", 90)
      .flat()
      .filter((q) => q.category === "SQL");
    expect(sql.some((q) => q.difficulty !== "Easy")).toBe(true);
  });
});

describe("slots that take turns", () => {
  const TOOLS = ["Excel", "Power BI", "Tableau"];

  it("gives Excel, Power BI and Tableau a turn every three days", () => {
    for (const minutes of [90, 120, 150]) {
      const days = fortnight("Data Analyst", minutes);
      days.forEach((day, i) => {
        expect(
          day.map((q) => q.category),
          `day ${i + 1} at ${minutes} minutes`,
        ).toContain(TOOLS[i % 3]);
      });
    }
  });

  it("leaves the tools whose turn it is not out of the day", () => {
    for (const minutes of [90, 120, 150]) {
      for (const day of fortnight("Data Analyst", minutes)) {
        expect(day.filter((q) => TOOLS.includes(q.category))).toHaveLength(1);
      }
    }
  });

  it("still fills the day when only the tools are switched on", () => {
    const tools = bank("Data Analyst", new Set()).filter((q) => TOOLS.includes(q.category));
    const plan = generatePlan(tools, { ...options, turn: 0 });
    expect(plan.totalMinutes).toBeGreaterThanOrEqual(120);
  });

  it("alternates Root Cause and Guesstimate", () => {
    // Not promised at 90 minutes: they rank low, so they are the first to give
    // up their time when a day is that tight.
    for (const minutes of [120, 150]) {
      fortnight("Data Analyst", minutes).forEach((day, i) => {
        expect(
          day.map((q) => q.category),
          `day ${i + 1} at ${minutes} minutes`,
        ).toContain(["Root Cause", "Guesstimate"][i % 2]);
      });
    }
  });

  const options = {
    dailyMinutes: 150,
    minMinutes: 120,
    difficultyMode: "balanced" as const,
    targetCompanies: [],
    today: new Date(2026, 7, 1),
    patternMastery: {},
    topicMastery: {},
    track: "Data Analyst",
  };
  const categories = (questions: SchedulerQuestion[], more = {}) =>
    generatePlan(questions, { ...options, ...more }).tasks.map((t) => t.question.category);

  it("keeps Excel's turn when a Power BI question is carried over", () => {
    const all = bank("Data Analyst", new Set());
    const carried = all.find((q) => q.category === "Power BI")!;
    const day = categories(all, { turn: 0, pinnedQuestionIds: [carried.id] });
    expect(day).toContain("Power BI");
    expect(day).toContain("Excel");
  });

  it("serves no Hard question on easy-first, whoever's turn it is", () => {
    const all = bank("Data Analyst", new Set());
    for (let turn = 0; turn < 6; turn++) {
      const plan = generatePlan(all, { ...options, turn, difficultyMode: "easy-first" });
      expect(plan.tasks.filter((t) => t.question.difficulty === "Hard")).toEqual([]);
    }
  });

  it("passes the turn on when a tool is switched off or finished", () => {
    const all = bank("Data Analyst", new Set());
    const withoutExcel = all.filter((q) => q.category !== "Excel");
    const excelDone = all.map((q) => (q.category === "Excel" ? { ...q, status: "solved" } : q));
    for (const questions of [withoutExcel, excelDone]) {
      const day = categories(questions, { turn: 0 });
      expect(day).not.toContain("Excel");
      expect(day.some((c) => TOOLS.includes(c))).toBe(true);
    }
  });
});

describe("the mix on the other tracks", () => {
  const count = (days: { category: string }[][], category: string) =>
    days.flat().filter((q) => q.category === category).length;
  const daysWith = (days: { category: string }[][], category: string) =>
    days.filter((day) => day.some((q) => q.category === category)).length;

  it("gives a long Data Science day two ML questions and still two DSA", () => {
    for (const day of fortnight("Data Science", 150)) {
      expect(day.filter((q) => q.category === "ML")).toHaveLength(2);
      expect(day.filter((q) => q.category === "DSA")).toHaveLength(2);
    }
  });

  it("gives Statistics twice as many Data Science days as Probability, dropping neither", () => {
    const days = fortnight("Data Science", 120);
    expect(daysWith(days, "Statistics")).toBeGreaterThan(daysWith(days, "Probability"));
    expect(daysWith(days, "Probability")).toBeGreaterThanOrEqual(4);
  });

  it("gives a long Product Management day clearly more Product than SQL", () => {
    const days = fortnight("Product Management", 150);
    expect(days[0].filter((q) => q.category === "Product")).toHaveLength(3);
    expect(count(days, "Product")).toBeGreaterThan(1.5 * count(days, "SQL"));
  });

  it("stops the extra Product question while a fortnight's worth is left", () => {
    const all = bank("Product Management", new Set());
    const product = all.filter((q) => q.category === "Product");
    const nearlyDone = new Set(product.slice(28).map((q) => q.id));
    const plan = generatePlan(bank("Product Management", nearlyDone), {
      dailyMinutes: 150,
      minMinutes: 120,
      difficultyMode: "balanced",
      targetCompanies: [],
      today: new Date(2026, 7, 1),
      patternMastery: {},
      topicMastery: {},
      track: "Product Management",
    });
    expect(plan.tasks.filter((t) => t.question.category === "Product")).toHaveLength(2);
  });

  it("alternates Power BI with Tableau, and Root Cause with Statistics, for a Business Analyst", () => {
    for (const minutes of [90, 120, 150]) {
      const days = fortnight("Business Analyst", minutes);
      for (const topic of ["Power BI", "Tableau", "Root Cause", "Statistics"]) {
        expect(daysWith(days, topic), `${topic} at ${minutes} minutes`).toBe(7);
      }
    }
  });
});
