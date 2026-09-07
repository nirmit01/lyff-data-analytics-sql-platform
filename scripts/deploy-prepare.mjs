/**
 * One command to make a hosted database ready — and to bring an existing one
 * up to date.
 *
 * Every step is idempotent: `db push` only applies what is missing, and both
 * seeders upsert. So this is equally the first-deploy command and the
 * after-a-schema-or-content-change command, which is the point — there is no
 * separate migration path to remember or get wrong.
 *
 *   DATABASE_URL="postgresql://..." npm run deploy:prepare
 *
 * It never deletes: `db push` runs without --accept-data-loss, so a change that
 * would drop a column fails loudly instead of taking user data with it.
 *
 * Ends by printing exactly what to paste into Vercel.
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
  console.error(
    "\nDATABASE_URL must be a postgres:// connection string.\n\n" +
      'Example:\n  DATABASE_URL="postgresql://user:pass@host/db?sslmode=require" npm run deploy:prepare\n\n' +
      "Get one free at https://neon.tech — create a project and copy the connection string.\n",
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

const step = (n, label) => console.log(`\n[${n}/5] ${label}\n${"-".repeat(60)}`);

step(1, "Pointing Prisma at Postgres");
syncProvider();
run("prisma", ["generate"]);

step(2, "Applying the schema (adds what is missing, never drops)");
run("prisma", ["db", "push", "--skip-generate"]);

step(3, "Loading the Daily Practice question bank");
run("tsx", ["prisma/seed.ts"]);

step(4, "Loading the Deep Dive library");
run("tsx", ["prisma/seed-deep-dive.ts"]);

step(5, "Building the practice schema and its read-only role");
if (!process.env.PRACTICE_ROLE_PASSWORD) {
  console.log(
    "Note: PRACTICE_ROLE_PASSWORD is not set, so a new one is generated and the\n" +
      '"practice_ro" role\'s password is rotated. If this database is already\n' +
      "deployed, update PRACTICE_DATABASE_URL in your host afterwards or SQL\n" +
      "grading will stop working.\n" +
      "\nTo update content without touching any of this, use:\n" +
      "  npm run deploy:update\n",
  );
}
run("tsx", ["scripts/provision-practice.ts"]);

console.log(`
${"=".repeat(60)}
Database is ready. Existing accounts, progress and attempts were not touched —
nothing above deletes rows.

Set these in Vercel (Project Settings -> Environment Variables), then redeploy:

  DATABASE_URL           the connection string you just used
  PRACTICE_DATABASE_URL  printed by step 4, just above
  APP_URL                https://your-app.vercel.app

Optional, for password-reset emails:
  RESEND_API_KEY         from https://resend.com (free tier)

Note: your local schema.prisma now says postgresql. Running any local command
without DATABASE_URL set switches it back to sqlite automatically.
${"=".repeat(60)}
`);
