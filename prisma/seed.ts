import { PrismaClient } from "@prisma/client";
import { ALL_QUESTIONS, COMPANIES, SOURCES, TOPICS, validateBank, CATEGORY_CAPS } from "../src/data";
import { resolveAnswerKeys } from "../src/data/answers";
import { runUserQuery } from "../src/lib/practice-db";

const prisma = new PrismaClient();

/** Render one result cell for the stored sample, without timezone surprises. */
function displayValue(v: unknown): unknown {
  if (!(v instanceof Date)) return v;
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  const midnight = v.getHours() === 0 && v.getMinutes() === 0 && v.getSeconds() === 0;
  return midnight ? date : `${date} ${pad(v.getHours())}:${pad(v.getMinutes())}`;
}

async function main() {
  console.log("Validating question bank...");
  const { ok, errors, counts } = validateBank();
  if (!ok) {
    console.error("Question bank failed validation:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }

  console.log("Bank OK. Counts against caps:");
  for (const [cat, cap] of Object.entries(CATEGORY_CAPS)) {
    console.log(`  ${cat.padEnd(12)} ${String(counts[cat] ?? 0).padStart(3)} / ${cap}`);
  }
  console.log(`  ${"TOTAL".padEnd(12)} ${String(ALL_QUESTIONS.length).padStart(3)}`);

  console.log("\nSeeding reference data...");
  for (const s of SOURCES) {
    await prisma.source.upsert({
      where: { name: s.name },
      create: { name: s.name, homepage: s.homepage, kind: s.kind, notes: s.notes },
      update: { homepage: s.homepage, kind: s.kind, notes: s.notes },
    });
  }
  for (const c of COMPANIES) {
    await prisma.company.upsert({
      where: { slug: c.slug },
      create: c,
      update: { name: c.name, bucket: c.bucket },
    });
  }
  for (const t of TOPICS) {
    await prisma.topic.upsert({
      where: { slug: t.slug },
      create: t,
      update: { name: t.name, category: t.category, weight: t.weight },
    });
  }

  const topicIds = new Map((await prisma.topic.findMany()).map((t) => [t.slug, t.id]));
  const companyIds = new Map((await prisma.company.findMany()).map((c) => [c.slug, c.id]));
  const sourceIds = new Map((await prisma.source.findMany()).map((s) => [s.name, s.id]));

  // Decide how each question is graded. For SQL we PROVE verifiability by
  // executing the stored reference against the practice database — a flag that
  // could drift out of sync would be worse than no flag at all.
  console.log("\nDetermining grading mode per question...");
  // Answer keys are stored by TITLE and resolved to ids here. An unknown title
  // aborts the seed rather than silently dropping (or mis-attaching) a key.
  const { byId: answerKeys, unmatched } = resolveAnswerKeys(ALL_QUESTIONS);
  if (unmatched.length) {
    console.error("Answer keys whose title matches no question:");
    for (const t of unmatched) console.error("  - " + t);
    process.exit(1);
  }

  const verification = new Map<string, string>();
  /**
   * The shape each SQL solution returns, captured while we are already running
   * it to decide the grading mode.
   *
   * Showing this BEFORE the question is answered turns "guess which columns I
   * wanted" into "produce this". It is derived rather than authored, so it
   * cannot drift away from the solution the way a hand-written note would.
   */
  const shapes = new Map<string, string>();
  const SAMPLE_ROWS = 3;
  let sqlVerifiable = 0;
  for (const q of ALL_QUESTIONS) {
    if (answerKeys[q.id]) {
      verification.set(q.id, "numeric");
      continue;
    }
    if (q.category === "SQL" && q.solution) {
      const res = await runUserQuery(q.solution);
      if (res.ok && res.rowCount > 0) {
        verification.set(q.id, "sql");
        shapes.set(
          q.id,
          JSON.stringify({
            columns: res.columns,
            // Dates arrive as JS Date objects and JSON.stringify would render
            // them as UTC instants — so a January bucket built from local
            // midnight displays as "2023-12-31T19:00:00Z", which reads as the
            // wrong month entirely. Format from the local parts the value was
            // built from, and keep a time only when there is one.

            // A handful of rows is a worked example; the whole result would be
            // the answer, and the point is to show the format, not give it away.
            rows: res.allRows.slice(0, SAMPLE_ROWS).map((r) => r.map(displayValue)),
            totalRows: res.rowCount,
          }),
        );
        sqlVerifiable++;
        continue;
      }
    }
    verification.set(q.id, "self");
  }
  const numericCount = [...verification.values()].filter((v) => v === "numeric").length;
  console.log(`  sql-graded:     ${sqlVerifiable}`);
  console.log(`  numeric-graded: ${numericCount}`);
  console.log(`  self-graded:    ${ALL_QUESTIONS.length - sqlVerifiable - numericCount}`);

  /**
   * A dead practice database looks exactly like "every query returned nothing".
   *
   * `runUserQuery` reports failure the same way it reports an empty result, so
   * an unreachable practice DB does not raise — it quietly grades every SQL
   * question as self-marked and writes that. The damage is invisible: the seed
   * succeeds, and SQL auto-grading is simply gone until someone notices.
   *
   * Some SQL questions failing is normal. ALL of them failing is not a fact
   * about the questions, it is a fact about the connection, so refuse to write
   * that. Set ALLOW_NO_SQL_GRADING=1 only when you genuinely intend it.
   */
  const sqlCandidates = ALL_QUESTIONS.filter(
    (q) => q.category === "SQL" && q.solution && !answerKeys[q.id],
  ).length;
  if (sqlCandidates > 0 && sqlVerifiable === 0 && process.env.ALLOW_NO_SQL_GRADING !== "1") {
    console.error(
      `\nRefusing to seed: all ${sqlCandidates} SQL questions failed verification.\n` +
        "\nThat is almost certainly the practice database being unreachable rather\n" +
        "than every query being wrong. Writing this would silently downgrade every\n" +
        "SQL question to self-graded and remove auto-grading from the app.\n" +
        "\nCheck PRACTICE_DATABASE_URL, then run again. To proceed anyway:\n" +
        "\n  ALLOW_NO_SQL_GRADING=1\n",
    );
    process.exit(1);
  }

  console.log(`\nSeeding ${ALL_QUESTIONS.length} questions...`);
  let n = 0;
  for (const q of ALL_QUESTIONS) {
    const spec = answerKeys[q.id];
    const data = {
      verification: verification.get(q.id) ?? "self",
      expectedShape: shapes.get(q.id) ?? null,
      answerSpec: spec ? JSON.stringify(spec) : null,
      category: q.category,
      title: q.title,
      topicId: topicIds.get(q.topic)!,
      pattern: q.pattern ?? null,
      difficulty: q.difficulty,
      estimatedMinutes: q.estimatedMinutes,
      sourceId: q.source ? (sourceIds.get(q.source) ?? null) : null,
      sourceUrl: q.sourceUrl ?? null,
      sourceNote: q.sourceNote ?? null,
      frequencyScore: q.frequencyScore,
      patternValue: q.patternValue,
      conceptCoverage: q.conceptCoverage ?? Math.round((q.frequencyScore + q.patternValue) / 2),
      concepts: JSON.stringify(q.concepts ?? []),
      prerequisites: JSON.stringify(q.prerequisites ?? []),
      skillsTested: JSON.stringify(q.skillsTested ?? []),
      prompt: q.prompt ?? null,
      hint: q.hint ?? null,
      solution: q.solution ?? null,
      explanation: q.explanation ?? null,
      framework: q.framework ?? null,
      assumptions: q.assumptions ?? null,
      industry: q.industry ?? null,
      year: q.year ?? null,
      deepDiveId: q.deepDiveId ?? null,
    };

    await prisma.question.upsert({ where: { id: q.id }, create: { id: q.id, ...data }, update: data });

    await prisma.questionCompany.deleteMany({ where: { questionId: q.id } });
    for (const slug of q.companyTags ?? []) {
      const companyId = companyIds.get(slug);
      if (companyId) {
        await prisma.questionCompany.create({ data: { questionId: q.id, companyId } });
      }
    }

    if (++n % 100 === 0) console.log(`  ${n}/${ALL_QUESTIONS.length}`);
  }

  // Settings are created per account on first sign-in, so the seeder no longer
  // creates a singleton row.

  console.log("\nSeed complete.");
  const total = await prisma.question.count();
  console.log(`Database now holds ${total} questions.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
