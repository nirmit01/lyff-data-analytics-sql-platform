import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUserPage } from "@/lib/auth";
import { ArrowRight, Check } from "lucide-react";
import { Badge, Button, Meter } from "@/components/ui";
import { BankFilters } from "@/components/bank-filters";
import {
  CATEGORY_FROM_SLUG,
  DD_SECTION_FOR_CATEGORY,
  DIFFICULTY_CLASS,
  STATUS_LABEL,
  cn,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Every status that counts as "you have solved this". */
const SOLVED_STATUSES = new Set(["solved", "solved_quickly", "solved_with_hint", "mastered"]);

/**
 * The "Solved" chip must mean the same thing as the solved COUNT above it.
 * Matching the literal string alone made the header say "1 solved" while the
 * filter returned nothing, because the row was actually "solved_quickly".
 */
function matchesStatus(status: string, filter: string): boolean {
  if (filter === "solved") return SOLVED_STATUSES.has(status) && status !== "mastered";
  return status === filter;
}

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ topic?: string; difficulty?: string; status?: string; q?: string }>;
};

export default async function BankPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const filters = await searchParams;
  const category = CATEGORY_FROM_SLUG[slug];
  if (!category) notFound();
  const user = await requireUserPage(`/bank/${slug}`);

  const where = {
    category,
    ...(filters.topic ? { topic: { slug: filters.topic } } : {}),
    ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
  };

  const [questions, topics, total] = await Promise.all([
    prisma.question.findMany({
      where,
      include: {
        topic: true,
        source: true,
        progress: { where: { userId: user.id } },
        companies: { include: { company: true } },
      },
      orderBy: [{ frequencyScore: "desc" }, { title: "asc" }],
      take: 400,
    }),
    prisma.topic.findMany({ where: { category }, orderBy: { weight: "desc" } }),
    prisma.question.count({ where: { category } }),
  ]);

  // Searched here rather than in the query: SQLite and Postgres disagree on
  // case sensitivity, and people do not expect search to care.
  const needle = filters.q?.trim().toLowerCase();
  const filtered = questions.filter(
    (q) =>
      (!needle || q.title.toLowerCase().includes(needle)) &&
      (!filters.status || matchesStatus(q.progress[0]?.status ?? "not_started", filters.status)),
  );

  const solved = questions.filter((q) => SOLVED_STATUSES.has(q.progress[0]?.status ?? "")).length;
  const next = filtered.find((q) => !SOLVED_STATUSES.has(q.progress[0]?.status ?? ""));

  return (
    <div className="space-y-5">
      <div>
        <Link href="/practice" className="text-sm text-muted-foreground hover:text-foreground">
          ← Practice
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{category}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {solved} of {total} solved
              {DD_SECTION_FOR_CATEGORY[category] && (
                <>
                  {" · "}
                  <Link
                    href={`/deep-dive/learn?topic=${DD_SECTION_FOR_CATEGORY[category]}`}
                    className="text-primary hover:underline"
                  >
                    Learn the concepts first
                  </Link>
                </>
              )}
            </p>
          </div>
          {next && (
            <Link href={`/question/${next.id}`}>
              <Button>
                Practise next
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          )}
        </div>
        <Meter value={(solved / Math.max(1, total)) * 100} className="mt-3 h-1.5" />
      </div>

      <BankFilters
        path={`/bank/${slug}`}
        filters={filters}
        topics={topics.map((t) => ({ slug: t.slug, name: t.name }))}
        statuses={["not_started", "needs_review", "solved", "mastered"].map((v) => ({
          value: v,
          label: STATUS_LABEL[v],
        }))}
      />

      <div className="surface divide-y divide-border overflow-hidden">
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">
            Nothing matches those filters.{" "}
            <Link href={`/bank/${slug}`} className="text-primary hover:underline">
              Clear them
            </Link>
          </p>
        )}
        {filtered.map((q) => {
          const status = q.progress[0]?.status ?? "not_started";
          const isSolved = SOLVED_STATUSES.has(status);
          return (
            <Link
              key={q.id}
              href={`/question/${q.id}`}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
            >
              <span
                title={STATUS_LABEL[status]}
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border",
                  isSolved
                    ? "border-easy/40 bg-easy/15 text-easy"
                    : status === "not_started"
                      ? "border-border"
                      : "border-medium/60 bg-medium/15",
                )}
              >
                {isSolved && <Check className="size-3" />}
                <span className="sr-only">{STATUS_LABEL[status]}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{q.title}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {q.topic.name} · {q.estimatedMinutes} min
                </span>
              </span>
              <Badge className={DIFFICULTY_CLASS[q.difficulty]}>{q.difficulty}</Badge>
            </Link>
          );
        })}
      </div>
      {questions.length >= 400 && (
        <p className="text-xs text-muted-foreground">Showing the first 400 matches. Narrow the filters to see more.</p>
      )}
    </div>
  );
}
