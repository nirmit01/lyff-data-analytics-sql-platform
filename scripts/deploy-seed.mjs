/**
 * Load question and library content during a hosted build.
 *
 * Why this belongs in the build rather than in someone's terminal: the content
 * is defined in code, so a deploy that ships new questions and an unchanged
 * database ships a half-update — the UI offers a track whose questions are not
 * there. Keeping the two in step by remembering to run a command afterwards
 * worked exactly as well as that always works.
 *
 * It also runs in the right place. Seeding from a laptop meant every one of
 * ~1,300 upserts crossed a continent; from the build it is a few milliseconds
 * from the database, turning twenty minutes into a rounding error.
 *
 * Both seeders upsert, so this is safe to repeat on every deploy: accounts,
 * progress, attempts and plans are never touched. It is a no-op unless
 * DATABASE_URL is a real Postgres string, so local builds behave as before.
 *
 * Set SKIP_SEED=1 to deploy code without touching content.
 */

import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const url = process.env.DATABASE_URL ?? "";
if (!/^postgres(ql)?:\/\//i.test(url)) {
  console.log("[deploy-seed] No hosted database in DATABASE_URL — skipping content seed.");
  process.exit(0);
}

if (process.env.SKIP_SEED === "1") {
  console.log("[deploy-seed] SKIP_SEED=1 — leaving content as it is.");
  process.exit(0);
}

function binScript(pkg) {
  const pkgJsonPath = require.resolve(`${pkg}/package.json`, { paths: [root] });
  const { bin } = require(pkgJsonPath);
  const rel = typeof bin === "string" ? bin : bin[pkg];
  return join(dirname(pkgJsonPath), rel);
}

const steps = [
  ["the question bank", "prisma/seed.ts"],
  ["the concept library", "prisma/seed-deep-dive.ts"],
];

for (const [label, script] of steps) {
  console.log(`\n[deploy-seed] Updating ${label}...`);
  try {
    execFileSync(process.execPath, [binScript("tsx"), script], { cwd: root, stdio: "inherit" });
  } catch {
    console.error(
      `\n[deploy-seed] Could not update ${label}.\n` +
        "\nThe build is stopped rather than shipping code whose content did not\n" +
        "land with it — that combination is what produces a track the UI offers\n" +
        "and the database cannot fill.\n" +
        "\nThe seeder's own message above says what went wrong. If it is the\n" +
        "practice database being unreachable, check PRACTICE_DATABASE_URL: SQL\n" +
        "grading is decided by running each solution against it.\n" +
        "\nTo ship this deploy without touching content, set SKIP_SEED=1.\n",
    );
    process.exit(1);
  }
}

console.log("\n[deploy-seed] Content is up to date.");
