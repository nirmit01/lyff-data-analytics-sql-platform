import Link from "next/link";
import { SearchX } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, EmptyState } from "@/components/ui";
import { SearchBar } from "@/components/search-bar";
import {
  CATEGORY_CLASS,
  DIFFICULTY_CLASS,
  STATUS_LABEL,
  categorySlug,
  cn,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const LIMIT = 40;

/**
 * One search across everything.
 *
 * Previously the only search lived inside the library and covered its own
 * content, so a question in the practice bank — the bulk of the app — could not
 * be found at all. This searches both and labels where each result lives.
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUserPage("/search");
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  if (query.length < 2) {
    return (
      <div className="space-y-6">
        <Header />
        <EmptyState
          title="Search every question and concept"
          body="Type at least two characters — try “window function”, “retention”, “Bayes” or “DAX”."
        />
      </div>
    );
  }

  const [questions, concepts] = await Promise.all([
    prisma.question.findMany({
      where: {
        OR: [{ title: { contains: query } }, { prompt: { contains: query } }],
      },
      include: { topic: true, progress: { where: { userId: user.id } } },
      orderBy: [{ frequencyScore: "desc" }],
      take: LIMIT,
    }),
    prisma.deepDiveContent.findMany({
      where: {
        contentType: "CONCEPT",
        OR: [{ title: { contains: query } }, { explanation: { contains: query } }],
      },
      take: 15,
    }),
  ]);

  const total = questions.length + concepts.length;

  return (
    <div className="space-y-6">
      <Header />

      <p className="text-sm text-muted-foreground">
        {total === 0
          ? "No matches."
          : `${total} match${total === 1 ? "" : "es"} for “${query}”`}
      </p>

      {total === 0 && (
        <div className="surface p-10 text-center">
          <SearchX className="mx-auto size-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">Nothing matched “{query}”</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Try a shorter or more common phrase — searching matches question titles and wording,
            not answers.
          </p>
        </div>
      )}

      {questions.length > 0 && (
        <section>
          <h2 className="stat-label mb-2">Practice questions ({questions.length})</h2>
          <div className="surface divide-y divide-border">
            {questions.map((question) => {
              const status = question.progress[0]?.status ?? "not_started";
              return (
                <Link
                  key={question.id}
                  href={`/question/${question.id}`}
                  className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium">{question.title}</span>
                      {status !== "not_started" && (
                        <Badge
                          className={cn(
                            status === "mastered" && "border-easy/30 bg-easy/10 text-easy",
                            status === "needs_review" && "border-hard/30 bg-hard/10 text-hard",
                          )}
                        >
                          {STATUS_LABEL[status]}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                      {question.topic.name}
                      {question.prompt ? ` · ${question.prompt.slice(0, 90)}` : ""}
                    </div>
                  </div>
                  <Badge className={DIFFICULTY_CLASS[question.difficulty]}>
                    {question.difficulty}
                  </Badge>
                  <Badge className={CATEGORY_CLASS[question.category]}>{question.category}</Badge>
                </Link>
              );
            })}
          </div>
          {questions.length === LIMIT && (
            <p className="mt-2 text-xs text-muted-foreground">
              Showing the first {LIMIT}. Narrow the search to see more.
            </p>
          )}
        </section>
      )}

      {concepts.length > 0 && (
        <section>
          <h2 className="stat-label mb-2">Concepts to read ({concepts.length})</h2>
          <div className="surface divide-y divide-border">
            {concepts.map((c) => (
              <Link
                key={c.id}
                href={`/library/content/${c.id}`}
                className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
              >
                <div className="min-w-0 flex-1">
                  <span className="truncate text-sm font-medium">{c.title}</span>
                  <div className="mt-0.5 text-xs text-muted-foreground">{c.category}</div>
                </div>
                <Badge>Concept</Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      {questions.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Looking for a whole topic instead?{" "}
          <Link
            href={`/bank/${categorySlug(questions[0].category)}`}
            className="text-primary hover:underline"
          >
            Browse the {questions[0].category} bank →
          </Link>
        </p>
      )}
    </div>
  );
}

function Header() {
  return (
    <div>
      <div className="stat-label">Search</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Find anything</h1>
      <div className="mt-4 max-w-xl">
        <SearchBar autoFocus />
      </div>
    </div>
  );
}
