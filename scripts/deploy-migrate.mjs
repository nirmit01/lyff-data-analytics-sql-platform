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

/** True only when this file is being run, not imported by a test. */
const isDirectRun = Boolean(process.argv[1] && process.argv[1].includes("deploy-migrate"));

const url = process.env.DATABASE_URL ?? "";
if (isDirectRun && !/^postgres(ql)?:\/\//i.test(url)) {
  console.log("[deploy-migrate] No hosted database in DATABASE_URL — skipping schema sync.");
  process.exit(0);
}

function binScript(pkg) {
  const pkgJsonPath = require.resolve(`${pkg}/package.json`, { paths: [root] });
  const { bin } = require(pkgJsonPath);
  const rel = typeof bin === "string" ? bin : bin[pkg];
  return join(dirname(pkgJsonPath), rel);
}

/**
 * Run `db push`, returning its combined output instead of streaming it.
 *
 * The output has to be inspected to tell a genuinely destructive change from
 * one Prisma merely files under that heading, so it cannot simply be inherited
 * — but it is echoed either way, so the build log reads the same as before.
 */
function push(extraArgs = []) {
  const args = [binScript("prisma"), "db", "push", "--skip-generate", ...extraArgs];
  try {
    const out = execFileSync(process.execPath, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    process.stdout.write(out);
    return { ok: true, output: out };
  } catch (err) {
    const out = `${err.stdout ?? ""}${err.stderr ?? ""}`;
    process.stdout.write(out);
    return { ok: false, output: out };
  }
}

/**
 * Is every warning here just a unique constraint being ADDED?
 *
 * Adding a unique constraint cannot destroy anything. It either applies, or it
 * fails because rows already violate it and the database is left exactly as it
 * was. Prisma groups it under `--accept-data-loss` all the same, which meant
 * this guard — written to stop a deploy from dropping a column — was also
 * blocking a change that has no destructive outcome available to it. Refusing
 * it unattended protected nothing and stopped the site from shipping.
 *
 * So that one class is retried automatically. Every other warning still fails
 * the build, and the retry is deliberately narrow: a single line mentioning a
 * dropped or altered column is enough to fall through.
 */
export function onlyAddedUniqueConstraints(output) {
  const warnings = output
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("•") || l.startsWith("-"))
    .map((l) => l.replace(/^[•-]\s*/, ""));

  if (warnings.length === 0) return false;
  return warnings.every((w) => /unique constraint .* will be added/i.test(w));
}

if (!isDirectRun) {
  // Imported for its classifier only; running a migration on import would be
  // an unpleasant surprise.
} else {
console.log("[deploy-migrate] Syncing the hosted schema (additive only)...");
let result = push();

if (!result.ok && onlyAddedUniqueConstraints(result.output)) {
  console.log(
    "\n[deploy-migrate] Every warning above is a unique constraint being added,\n" +
      "which cannot destroy data — it applies, or it fails and changes nothing.\n" +
      "Retrying with --accept-data-loss. A dropped or narrowed column would NOT\n" +
      "qualify and would still stop this build.\n",
  );
  result = push(["--accept-data-loss"]);
}

if (result.ok) {
  console.log("[deploy-migrate] Schema is up to date.");
} else {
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
          "\n1. A column being dropped or narrowed. That is destructive and is not\n" +
          "   retried automatically. Reconcile it by hand against the hosted\n" +
          "   database, then deploy again.\n" +
          "\n2. A unique constraint that was retried and still failed — meaning\n" +
          "   rows already violate it. Find the duplicates in the table named\n" +
          "   above and resolve them; the database was not changed.\n" +
          "\n3. A schema that will not validate, usually an env() with nothing\n" +
          "   behind it. Set the variable in this environment.\n" +
          "\nTo work against the hosted database directly:\n" +
          "\n  npm run deploy:update -- --accept-warnings\n" +
          "\nOnce the hosted schema matches, this step becomes a no-op and the\n" +
          "build proceeds normally.\n"),
  );
  process.exit(1);
}
}
