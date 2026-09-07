/**
 * Update an already-deployed database: schema, then content.
 *
 * This is the routine command — run it after adding questions or changing the
 * schema. It is deliberately NOT `deploy:prepare`, which additionally rebuilds
 * the SQL practice sandbox and, unless PRACTICE_ROLE_PASSWORD is pinned,
 * rotates the practice role's password. Rotating it invalidates the
 * PRACTICE_DATABASE_URL already set in the deployment, which silently breaks
 * SQL grading until the variable is updated by hand. Content updates have no
 * business doing that.
 *
 *   DATABASE_URL="postgresql://..." npm run deploy:update
 *
 * Every step is idempotent and additive: `db push` runs without
 * --accept-data-loss, and both seeders upsert. Accounts, progress, attempts and
 * daily plans are never touched.
 */

import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncProvider } from "./set-provider.mjs";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const url = process.env.DATABASE_URL ?? "";
if (!/^postgres(ql)?:\/\//i.test(url)) {
  // Show the syntax for the shell actually being used. The bash form is a
  // no-op in PowerShell — it does not set the variable and does not error
  // loudly — so a Windows user following a bash example lands here with no
  // idea why, having pasted a correct URL.
  const powershell = process.platform === "win32";
  const example = powershell
    ? '  $env:DATABASE_URL = "postgresql://..."; npm run deploy:update\n' +
      "\nand afterwards, to avoid pointing later commands at production:\n" +
      "\n  Remove-Item Env:\\DATABASE_URL\n"
    : '  DATABASE_URL="postgresql://..." npm run deploy:update\n';

  console.error(
    "\nDATABASE_URL must be a postgres:// connection string." +
      (url ? `\nGot: ${url.slice(0, 24)}${url.length > 24 ? "..." : ""}` : "\nIt is not set.") +
      `\n\n${example}` +
      "\nThe URL is in Vercel: Project -> Settings -> Environment Variables -> DATABASE_URL.\n",
  );
  process.exit(1);
}

function binScript(pkg) {
  const pkgJsonPath = require.resolve(`${pkg}/package.json`, { paths: [root] });
  const { bin } = require(pkgJsonPath);
  const rel = typeof bin === "string" ? bin : bin[pkg];
  return join(dirname(pkgJsonPath), rel);
}
const run = (pkg, args) =>
  execFileSync(process.execPath, [binScript(pkg), ...args], { cwd: root, stdio: "inherit" });

const step = (n, label) => console.log(`\n[${n}/4] ${label}\n${"-".repeat(60)}`);

step(1, "Pointing Prisma at Postgres");
syncProvider();
run("prisma", ["generate"]);

/**
 * Adding a UNIQUE constraint is refused by `db push` unless you accept the
 * data-loss warnings — not because anything is dropped, but because Prisma
 * cannot know whether existing rows already violate it, and finding out is the
 * operator's job. That is the correct default for the build, which runs
 * unattended; it is the wrong default here, where a human is watching and can
 * decide. So it stays off unless asked for explicitly.
 */
const acceptWarnings = process.argv.includes("--accept-warnings");

step(2, "Applying the schema (adds what is missing, never drops)");
try {
  run("prisma", [
    "db",
    "push",
    "--skip-generate",
    ...(acceptWarnings ? ["--accept-data-loss"] : []),
  ]);
} catch (err) {
  // Already opted in and it still failed: that is a real problem, so surface
  // the original error rather than the advice below, which no longer applies.
  if (acceptWarnings) throw err;
  console.error(
    "\nPrisma refused the change and printed its reason above.\n" +
      "\nIf that reason is a UNIQUE constraint being ADDED, nothing is dropped —\n" +
      "Prisma is warning that the constraint will fail if duplicate rows already\n" +
      "exist. Check the tables it named, and if they are clean, re-run with:\n" +
      "\n  npm run deploy:update -- --accept-warnings\n" +
      "\nIf instead it names a column being dropped or narrowed, stop and\n" +
      "reconcile that by hand — that flag would destroy those values.\n",
  );
  process.exit(1);
}

step(3, "Updating the Daily Practice question bank");
run("tsx", ["prisma/seed.ts"]);

step(4, "Updating the Deep Dive library");
run("tsx", ["prisma/seed-deep-dive.ts"]);

console.log(`
${"=".repeat(60)}
Update complete. Accounts, progress and attempts were not touched, and the
practice sandbox and its PRACTICE_DATABASE_URL were left exactly as they were.
${"=".repeat(60)}
`);
