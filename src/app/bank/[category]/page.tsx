import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUserPage } from "@/lib/auth";
import { ArrowRight } from "lucide-react";
import { Badge, LinkButton, Meter, PageHeader } from "@/components/ui";
import { BankFilters } from "@/components/bank-filters";
import { QuestionRow } from "@/components/question-row";
import {
  CATEGORY_FROM_SLUG,
  DD_SECTION_FOR_CATEGORY,
  DIFFICULTY_CLASS,
  STATUS_LABEL,
} from "@/lib/utils";
import { questionsVisibleTo } from "@/lib/retired";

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
    ...questionsVisibleTo(user.id),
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
    prisma.question.count({ where: { ...questionsVisibleTo(user.id), category } }),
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
      <PageHeader
        title={category}
        back={{ href: "/practice", label: "Practice" }}
        action={
          next && (
            <LinkButton href={`/question/${next.id}`}>
              Practise next
              <ArrowRight className="size-4" />
            </LinkButton>
          )
        }
      >
        {solved} of {total} solved
        {DD_SECTION_FOR_CATEGORY[category] && (
          <>
            {" · "}
            <Link
              href={`/library/${DD_SECTION_FOR_CATEGORY[category]}`}
              className="text-primary hover:underline"
            >
              Read the concepts first
            </Link>
          </>
        )}
      </PageHeader>
      <Meter value={(solved / Math.max(1, total)) * 100} className="h-1.5" />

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
          return (
            <QuestionRow
              key={q.id}
              href={`/question/${q.id}`}
              title={q.title}
              detail={`${q.topic.name} · ${q.estimatedMinutes} min`}
              state={SOLVED_STATUSES.has(status) ? "done" : status === "not_started" ? "none" : "started"}
              stateLabel={STATUS_LABEL[status]}
            >
              <Badge className={DIFFICULTY_CLASS[q.difficulty]}>{q.difficulty}</Badge>
            </QuestionRow>
          );
        })}
      </div>
      {questions.length >= 400 && (
        <p className="text-xs text-muted-foreground">Showing the first 400 matches. Narrow the filters to see more.</p>
      )}
    </div>
  );
}
