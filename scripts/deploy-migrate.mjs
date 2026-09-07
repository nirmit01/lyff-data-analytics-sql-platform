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
import { readFileSync } from "node:fs";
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
  // The message used to assert data loss as "the usual cause", which sent the
  // reader looking for a dropped column when the real failure had been a
  // schema that would not validate at all. Both are listed now, and the
  // validation case is checked rather than guessed at.
  const unresolved = ["DIRECT_URL", "DATABASE_URL"].filter(
    (name) =>
      readFileSync(join(root, "prisma", "schema.prisma"), "utf8").includes(`env("${name}")`) &&
      (process.env[name] ?? "").trim() === "",
  );

  console.error(
    "\n[deploy-migrate] Could not apply the schema.\n" +
      "\nThis build has been stopped on purpose: the running deployment is still\n" +
      "serving, and its database was not modified.\n" +
      (unresolved.length
        ? `\nThe schema reads ${unresolved.join(" and ")}, which ${
            unresolved.length > 1 ? "are" : "is"
          } not set in this\nenvironment. Prisma refuses to validate a schema whose env() resolves to\nnothing, so define ${
            unresolved.length > 1 ? "them" : "it"
          } in the deployment's environment variables, or\nremove the line if this database does not need it.\n`
        : "\nThe Prisma output above says which of these it is:\n" +
          "\n1. A UNIQUE constraint being ADDED. Nothing is dropped — Prisma cannot\n" +
          "   tell whether existing rows already violate it, so it refuses to guess.\n" +
          "   Check the named tables for duplicates, then apply it deliberately:\n" +
          "\n     npm run deploy:update -- --accept-warnings\n" +
          "\n2. A column being dropped or narrowed. Do NOT use that flag; it would\n" +
          "   destroy those values. Reconcile it by hand first.\n" +
          "\n3. A schema that will not validate, usually an env() with nothing\n" +
          "   behind it. Set the variable in this environment.\n" +
          "\nOnce the hosted schema matches, this step becomes a no-op and the\n" +
          "build proceeds normally.\n"),
  );
  process.exit(1);
}
