/**
 * Apply pending schema changes during a hosted build.
 *
 * Without this, shipping a commit that adds a column produces a deployment
 * whose Prisma client expects a database that does not exist yet: every page
 * touching that table 500s until someone remembers to run the migration by
 * hand. That is a broken production site caused purely by ordering.
 *
 * Two deliberate constraints:
 *
 * - It runs `db push` WITHOUT --accept-data-loss. A change that would drop or
 *   narrow a column fails the build instead of applying, so the previous
 *   deployment stays live and nobody's data is destroyed by a deploy.
 * - It is a no-op unless DATABASE_URL is a real Postgres string, so local
 *   builds and CI without a database behave exactly as before.
 */

import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const url = process.env.DATABASE_URL ?? "";
if (!/^postgres(ql)?:\/\//i.test(url)) {
  console.log("[deploy-migrate] No hosted database in DATABASE_URL — skipping schema sync.");
  process.exit(0);
}

function binScript(pkg) {
  const pkgJsonPath = require.resolve(`${pkg}/package.json`, { paths: [root] });
  const { bin } = require(pkgJsonPath);
  const rel = typeof bin === "string" ? bin : bin[pkg];
  return join(dirname(pkgJsonPath), rel);
}

console.log("[deploy-migrate] Syncing the hosted schema (additive only)...");
try {
  execFileSync(process.execPath, [binScript("prisma"), "db", "push", "--skip-generate"], {
    cwd: root,
    stdio: "inherit",
  });
  console.log("[deploy-migrate] Schema is up to date.");
} catch {
  console.error(
    "\n[deploy-migrate] Could not apply the schema.\n" +
      "\nThis build has been stopped on purpose: the running deployment is still\n" +
      "serving, and its database was not modified.\n" +
      "\nThe usual cause is a change that would drop or narrow a column, which is\n" +
      "refused rather than applied. Reconcile it deliberately against the hosted\n" +
      "database before deploying again:\n" +
      '\n  DATABASE_URL="postgresql://..." npx prisma db push\n',
  );
  process.exit(1);
}
