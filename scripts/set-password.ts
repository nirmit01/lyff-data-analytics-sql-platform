/**
 * Set an account's password directly, without email.
 *
 * Password reset normally goes through a one-time link, which needs a mail
 * provider. This is the way back in when mail is not configured, when the link
 * never arrived, or when you are locked out of your own deployment.
 *
 * It runs against whatever DATABASE_URL points at, so the same command fixes a
 * local account or a production one:
 *
 *   npm run set-password -- you@example.com
 *   npm run set-password                      (lists the accounts)
 *
 * The new password is typed at a prompt rather than passed as an argument, so
 * it does not end up in shell history or in the process list. For automation,
 * set NEW_PASSWORD in the environment instead.
 *
 * Changing a password destroys that account's sessions, exactly as the reset
 * flow does: if you are doing this because the account was compromised, leaving
 * the intruder signed in would defeat the point.
 */

import { createInterface } from "node:readline";
import { PrismaClient } from "@prisma/client";
import { hashPassword, normaliseEmail, passwordProblem } from "../src/lib/password";

const prisma = new PrismaClient();

/** Read one line without echoing it back to the terminal. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });

    const stdout = process.stdout as NodeJS.WriteStream & { muted?: boolean };
    stdout.muted = false;
    // @ts-expect-error — replacing the writer is the standard way to mask input.
    rl._writeToOutput = (chunk: string) => {
      if (!stdout.muted) process.stdout.write(chunk);
    };

    rl.question(question, (answer) => {
      stdout.muted = false;
      process.stdout.write("\n");
      rl.close();
      resolve(answer);
    });
    stdout.muted = true;
  });
}

async function listAccounts() {
  const users = await prisma.user.findMany({
    select: { email: true, name: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  if (users.length === 0) {
    console.log("No accounts exist in this database.");
    return;
  }
  console.log(`${users.length} account${users.length === 1 ? "" : "s"}:\n`);
  for (const u of users) {
    console.log(`  ${u.email}${u.name ? `  (${u.name})` : ""}  — created ${u.createdAt.toISOString().slice(0, 10)}`);
  }
  console.log("\nRe-run with one of these addresses:\n  npm run set-password -- <email>");
}

async function main() {
  const email = normaliseEmail(process.argv[2] ?? "");

  if (!email) {
    await listAccounts();
    return;
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, name: true } });
  if (!user) {
    console.error(`No account found for "${email}".\n`);
    await listAccounts();
    process.exitCode = 1;
    return;
  }

  const fromEnv = process.env.NEW_PASSWORD;
  const password = fromEnv ?? (await askHidden(`New password for ${user.email}: `));

  const problem = passwordProblem(password);
  if (problem) {
    console.error(problem);
    process.exitCode = 1;
    return;
  }

  if (!fromEnv) {
    const confirm = await askHidden("Type it again to confirm: ");
    if (confirm !== password) {
      console.error("Those passwords do not match. Nothing was changed.");
      process.exitCode = 1;
      return;
    }
  }

  const passwordHash = await hashPassword(password);
  const [, sessions] = await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
  ]);

  console.log(`\nPassword updated for ${user.email}.`);
  console.log(`Signed out ${sessions.count} existing session${sessions.count === 1 ? "" : "s"}.`);
  console.log("Sign in with the new password.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
