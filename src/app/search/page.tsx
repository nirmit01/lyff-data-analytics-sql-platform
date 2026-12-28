import Link from "next/link";
import { requireUserPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { searchDeepDive } from "@/lib/deep-dive-service";
import { searchAll } from "@/lib/search";
import { SearchBar } from "@/components/search-bar";
import { QuestionRow } from "@/components/question-row";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { DD_TYPE_LABEL, DIFFICULTY_CLASS, STATUS_LABEL } from "@/lib/utils";
import { questionsVisibleTo } from "@/lib/retired";

export const dynamic = "force-dynamic";

const LIMIT = 40;
const SOLVED = new Set(["solved", "solved_quickly", "solved_with_hint", "mastered"]);
const EXAMPLES = ["window function", "retention", "Bayes", "XLOOKUP", "DAX", "pricing"];

/** One search across every question and everything in the Library. */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUserPage("/search");
  const query = ((await searchParams).q ?? "").trim();
  const ready = query.length >= 2;

  const [bank, library] = ready
    ? await Promise.all([
        prisma.question.findMany({
          where: questionsVisibleTo(user.id),
          select: {
            id: true,
            title: true,
            prompt: true,
            category: true,
            difficulty: true,
            pattern: true,
            topic: { select: { name: true } },
            progress: { where: { userId: user.id }, select: { status: true } },
          },
          orderBy: { frequencyScore: "desc" },
        }),
        searchDeepDive(user.id, query),
      ])
    : [[], []];

  const questions = searchAll(
    bank.map((q) => ({
      ...q,
      body: q.prompt,
      extra: `${q.category} ${q.topic.name} ${q.pattern ?? ""}`,
    })),
    query,
  );
  // Library questions that Practice also holds are already in the first list.
  const reading = library.filter((r) => !r.inBank);
  const total = questions.length + reading.length;

  return (
    <div className="space-y-6">
      <PageHeader title="Search" />
      {/* On a desktop the bar at the top of every page is this same control. */}
      <div className="lg:hidden">
        <SearchBar autoFocus={!ready} />
      </div>

      {!ready && (
        <div>
          <p className="text-sm text-muted-foreground">
            Find any question or Library page by a word in it. For example:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((e) => (
              <Link
                key={e}
                href={`/search?q=${encodeURIComponent(e)}`}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-sm transition-colors hover:border-primary/60"
              >
                {e}
              </Link>
            ))}
          </div>
        </div>
      )}

      {ready && total === 0 && (
        <EmptyState title={`Nothing matches “${query}”`} body="Try one shorter or more common word." />
      )}

      {questions.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">
            Questions{" "}
            <span className="text-sm font-normal tabular-nums text-muted-foreground">
              {questions.length > LIMIT ? `first ${LIMIT} of ${questions.length}` : questions.length}
            </span>
          </h2>
          <div className="surface divide-y divide-border overflow-hidden">
            {questions.slice(0, LIMIT).map((q) => {
              const status = q.progress[0]?.status ?? "not_started";
              return (
                <QuestionRow
                  key={q.id}
                  href={`/question/${q.id}`}
                  title={q.title}
                  detail={`${q.category} · ${q.topic.name}`}
                  state={SOLVED.has(status) ? "done" : status === "not_started" ? "none" : "started"}
                  stateLabel={STATUS_LABEL[status]}
                >
                  <Badge className={DIFFICULTY_CLASS[q.difficulty]}>{q.difficulty}</Badge>
                </QuestionRow>
              );
            })}
          </div>
        </section>
      )}

      {reading.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">
            Library{" "}
            <span className="text-sm font-normal tabular-nums text-muted-foreground">
              {reading.length}
            </span>
          </h2>
          <div className="surface divide-y divide-border overflow-hidden">
            {reading.map((r) => (
              <Link
                key={r.id}
                href={`/library/content/${r.id}`}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{r.title}</span>
                  <span className="block text-xs text-muted-foreground">{r.sectionName}</span>
                </span>
                <Badge className="shrink-0">{DD_TYPE_LABEL[r.contentType]}</Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
