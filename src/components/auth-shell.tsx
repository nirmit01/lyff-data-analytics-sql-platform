import Link from "next/link";
import { Flame } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductPreview } from "./product-preview";

/**
 * Wraps an auth page in the split screen, fetching its own counts.
 *
 * Auth pages render this themselves rather than the root layout doing it, so
 * that the landing page — which is also signed-out but a completely different
 * shape — is not forced into the same frame.
 */
export async function AuthPage({ children }: { children: React.ReactNode }) {
  const [questionCount, conceptCount] = await Promise.all([
    prisma.question.count(),
    prisma.deepDiveContent.count({ where: { contentType: "CONCEPT" } }),
  ]);
  return (
    <AuthShell questionCount={questionCount} conceptCount={conceptCount}>
      {children}
    </AuthShell>
  );
}

/**
 * Rounded down to a readable figure, so the copy stays true as content grows.
 *
 * The step scales with the number: flooring everything to hundreds turned 96
 * concepts into a very silly "0+".
 */
export function roughly(n: number): string {
  if (n < 20) return String(n);
  const step = n >= 200 ? 100 : n >= 100 ? 50 : 10;
  return `${Math.floor(n / step) * step}+`;
}

/**
 * What you get, stated as outcomes.
 *
 * The previous version sold by attacking the alternative — "stop collecting
 * questions", "an endless queue you never reach the end of" — which puts a
 * problem in the reader's head instead of a reason to sign up. It also led with
 * SQL grading, which made a five-track product read as a SQL tool.
 */
const POINTS = [
  "A plan built for the role you are interviewing for",
  "Sized to the time you actually have that day",
  "Answers checked for you, with worked explanations",
  "Progress that decides what comes next",
];

export function AuthShell({
  children,
  questionCount,
  conceptCount,
}: {
  children: React.ReactNode;
  questionCount: number;
  conceptCount: number;
}) {
  return (
    <div className="flex min-h-screen w-full">
      <div className="relative hidden overflow-hidden border-r border-border bg-card/40 lg:flex lg:w-[52%] lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute -left-24 -top-32 size-[30rem] rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 -right-20 size-96 rounded-full bg-easy/10 blur-3xl"
          aria-hidden
        />

        <Link href="/" className="relative flex items-center gap-2 hover:opacity-80">
          <Flame className="size-5 text-medium" />
          <span className="text-sm font-semibold tracking-tight">LYFF</span>
        </Link>

        <div className="relative">
          <h1 className="max-w-md text-[2.6rem] font-semibold leading-[1.1] tracking-tight">
            Interview prep that plans your day for you.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            For data analysts, data scientists, product managers and business analysts — one
            focused session a day, built from what you are weakest at.
          </p>

          <ul className="mt-6 space-y-2">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <ProductPreview />
          </div>
        </div>

        <div className="relative flex gap-8 text-sm">
          <div>
            <div className="text-2xl font-semibold tabular-nums">{roughly(questionCount)}</div>
            <div className="text-xs text-muted-foreground">interview questions</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums">{roughly(conceptCount)}</div>
            <div className="text-xs text-muted-foreground">concepts to read</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums">5</div>
            <div className="text-xs text-muted-foreground">tracks, own plan each</div>
          </div>
        </div>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}
