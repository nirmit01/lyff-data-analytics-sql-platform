import { describe, expect, it } from "vitest";
// @ts-expect-error - plain .mjs build script, no types
import { onlyAddedUniqueConstraints } from "../scripts/deploy-migrate.mjs";

/**
 * This classifier decides whether the deploy is allowed to pass
 * `--accept-data-loss`. Getting it wrong in the permissive direction destroys
 * production data, so the destructive cases below matter more than the
 * permissive one.
 *
 * The first fixture is copied verbatim from a real failing Vercel build.
 */

const ADDED_CONSTRAINTS_ONLY = `
⚠️  There might be data loss when applying the changes:

  • A unique constraint covering the columns \`[userId,date,track]\` on the table \`DailyPlan\` will be added. If there are existing duplicate values, this will fail.
  • A unique constraint covering the columns \`[deepDiveId]\` on the table \`Question\` will be added. If there are existing duplicate values, this will fail.

Error: Use the --accept-data-loss flag to ignore the data loss warnings like prisma db push --accept-data-loss
`;

const DROPPED_COLUMN = `
⚠️  There might be data loss when applying the changes:

  • You are about to drop the column \`targetRole\` on the \`UserSettings\` table, which still contains 4 non-null values.

Error: Use the --accept-data-loss flag to ignore the data loss warnings
`;

const MIXED = `
⚠️  There might be data loss when applying the changes:

  • A unique constraint covering the columns \`[deepDiveId]\` on the table \`Question\` will be added. If there are existing duplicate values, this will fail.
  • You are about to drop the column \`notes\` on the \`Question\` table, which still contains 12 non-null values.

Error: Use the --accept-data-loss flag to ignore the data loss warnings
`;

const DROPPED_TABLE = `
⚠️  There might be data loss when applying the changes:

  • You are about to drop the \`Bookmark\` table, which is not empty.
`;

const NARROWED_COLUMN = `
⚠️  There might be data loss when applying the changes:

  • You are about to alter the column \`dailyMinutes\` on the \`UserSettings\` table, which contains 4 non-null values. The data in that column will be cast from \`Text\` to \`Integer\`.
`;

describe("deploy-migrate's data-loss classifier", () => {
  it("retries when every warning is a unique constraint being added", () => {
    // Adding a constraint either applies or fails; it cannot destroy rows.
    expect(onlyAddedUniqueConstraints(ADDED_CONSTRAINTS_ONLY)).toBe(true);
  });

  it("refuses a dropped column", () => {
    expect(onlyAddedUniqueConstraints(DROPPED_COLUMN)).toBe(false);
  });

  it("refuses a dropped table", () => {
    expect(onlyAddedUniqueConstraints(DROPPED_TABLE)).toBe(false);
  });

  it("refuses a narrowed column", () => {
    expect(onlyAddedUniqueConstraints(NARROWED_COLUMN)).toBe(false);
  });

  it("refuses when one destructive warning hides among safe ones", () => {
    // The dangerous case: a drop smuggled in alongside constraints that on
    // their own would have been waved through.
    expect(onlyAddedUniqueConstraints(MIXED)).toBe(false);
  });

  it("refuses when there are no warnings to classify", () => {
    // A failure with no warning block is some other error — a schema that will
    // not validate, an unreachable database — and must never be retried with
    // a data-loss flag.
    expect(onlyAddedUniqueConstraints("Error: P1001 Can't reach database server")).toBe(false);
    expect(onlyAddedUniqueConstraints("")).toBe(false);
  });
});
