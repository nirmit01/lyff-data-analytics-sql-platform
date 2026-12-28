import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUserPage } from "@/lib/auth";
import { Badge } from "@/components/ui";
import { QuestionPractice } from "@/components/question-practice";
import { OUTCOME_LABELS, type Outcome } from "@/lib/mastery";
import { PRACTICE_DDL } from "@/lib/practice-db";
import {
  CATEGORY_CLASS,
  DIFFICULTY_CLASS,
  STATUS_LABEL,
  categorySlug,
  formatSeconds,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

function parseArr(s: string): string[] {
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export default async function QuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUserPage(`/question/${id}`);
  const q = await prisma.question.findUnique({
    where: { id },
    include: {
      topic: true,
      source: true,
      progress: { where: { userId: user.id } },
      companies: { include: { company: true } },
      attempts: { where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 },
    },
  });
  if (!q) notFound();

  const concepts = parseArr(q.concepts);
  const skills = parseArr(q.skillsTested);
  const progress = q.progress[0] ?? null;

  // What quantity a numeric question wants, e.g. "Probability of winning if you
  // switch". Without it, a prompt phrased as a decision gives no clue that the
  // grader expects a number.
  let ask: string | undefined;
  if (q.answerSpec) {
    try {
      ask = (JSON.parse(q.answerSpec) as { ask?: string }).ask;
    } catch {
      ask = undefined;
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={`/bank/${categorySlug(q.category)}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← All {q.category} questions
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge className={CATEGORY_CLASS[q.category]}>{q.category}</Badge>
          <Badge className={DIFFICULTY_CLASS[q.difficulty]}>{q.difficulty}</Badge>
          <span>about {q.estimatedMinutes} min</span>
          <span>· {q.topic.name}</span>
          {progress && progress.attemptCount > 0 && (
            <span>
              · {STATUS_LABEL[progress.status]}, mastery {progress.masteryScore}%
            </span>
          )}
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{q.title}</h1>
      </div>

      <div className="surface p-5">
        <QuestionPractice
          key={q.id}
          question={{
            id: q.id,
            category: q.category,
            verification: q.verification,
            prompt: q.prompt,
            hint: q.hint,
            solution: q.solution,
            explanation: q.explanation,
            framework: q.framework,
            assumptions: q.assumptions,
            expectedShape: q.expectedShape,
            sourceName: q.source?.name ?? null,
            sourceUrl: q.sourceUrl,
            practiceSchema: q.category === "SQL" ? PRACTICE_DDL.trim() : undefined,
            ask,
          }}
        />
      </div>

      <details className="surface group p-5 text-sm">
        <summary className="cursor-pointer list-none font-medium">
          <span className="text-muted-foreground group-open:hidden">▸ </span>
          <span className="hidden text-muted-foreground group-open:inline">▾ </span>
          About this question
        </summary>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <h2 className="stat-label">Source</h2>
            {q.source &&
              (q.sourceUrl ? (
                <a
                  href={q.sourceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-primary hover:underline"
                >
                  {q.source.name} ↗
                </a>
              ) : (
                <p>{q.source.name}</p>
              ))}
            {q.sourceNote && <p className="text-xs text-muted-foreground">{q.sourceNote}</p>}
            {q.deepDiveId && (
              <Link href={`/deep-dive/content/${q.deepDiveId}`} className="block text-primary hover:underline">
                Read it in the Library →
              </Link>
            )}
          </div>

          {q.companies.length > 0 && (
            <div className="space-y-2">
              <h2 className="stat-label">Asked at</h2>
              <div className="flex flex-wrap gap-1.5">
                {q.companies.map((c) => (
                  <Link key={c.companyId} href={`/companies?company=${c.company.slug}`}>
                    <Badge className="hover:border-primary hover:text-primary">{c.company.name}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {(concepts.length > 0 || skills.length > 0) && (
            <div className="space-y-2">
              <h2 className="stat-label">Concepts tested</h2>
              <div className="flex flex-wrap gap-1.5">
                {[...new Set([...concepts, ...skills])].map((c) => (
                  <Badge key={c}>{c}</Badge>
                ))}
              </div>
            </div>
          )}

          {q.attempts.length > 0 && (
            <div className="space-y-1.5 text-xs">
              <h2 className="stat-label">Your attempts</h2>
              {q.attempts.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">{a.createdAt.toLocaleDateString()}</span>
                  <span>{OUTCOME_LABELS[a.outcome as Outcome] ?? a.outcome}</span>
                  <span className="tabular-nums">{a.timed ? formatSeconds(a.seconds) : "untimed"}</span>
                </div>
              ))}
              {progress?.nextReviewDate && (
                <p className="pt-1 text-muted-foreground">
                  Next review {progress.nextReviewDate.toLocaleDateString()}
                </p>
              )}
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
