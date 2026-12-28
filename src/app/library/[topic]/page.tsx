import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { listContent } from "@/lib/deep-dive-service";
import { BankFilters } from "@/components/bank-filters";
import { ContentList } from "@/components/deep-dive/content-list";
import { LinkButton, PageHeader } from "@/components/ui";
import { SECTION_BY_SLUG } from "@/data/deep-dive/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Search = { view?: string; q?: string; topic?: string; difficulty?: string; status?: string };

/** One topic: what to read, and the questions on it, a tab apart. */
export default async function TopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ topic: string }>;
  searchParams: Promise<Search>;
}) {
  const [{ topic }, { view, ...filters }] = await Promise.all([params, searchParams]);
  const def = SECTION_BY_SLUG[topic];
  if (!def) notFound();
  const user = await requireUserPage(`/library/${topic}`);

  const [reading, questions] = await Promise.all([
    listContent(user.id, topic, "concepts"),
    listContent(user.id, topic, "questions"),
  ]);
  const showQuestions = reading.length === 0 || (view === "questions" && questions.length > 0);
  const all = showQuestions ? questions : reading;
  const path = `/library/${topic}`;
  const categories = [...new Set(all.map((r) => r.category))];
  // Links from before the move arrive with ?topic=<this page>, and switching tab
  // can leave a subtopic the other tab lacks. Neither should empty the list.
  if (!categories.includes(filters.topic ?? "")) filters.topic = undefined;

  const needle = filters.q?.trim().toLowerCase();
  const rows = all.filter(
    (r) =>
      (!needle || r.title.toLowerCase().includes(needle)) &&
      (!filters.topic || r.category === filters.topic) &&
      (!filters.difficulty || r.difficulty === filters.difficulty) &&
      (!filters.status || r.status === filters.status),
  );
  const next = all.find((r) => r.status !== "SOLVED");
  const done = (list: typeof all) => list.filter((r) => r.status === "SOLVED").length;

  const tabs = [
    { label: "Read", href: path, list: reading, active: !showQuestions },
    { label: "Questions", href: `${path}?view=questions`, list: questions, active: showQuestions },
  ].filter((t) => t.list.length > 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={def.name}
        back={{ href: "/library", label: "Library" }}
        action={
          next && (
            <LinkButton href={next.href}>
              {showQuestions ? "Practise next" : "Read next"}
              <ArrowRight className="size-4" />
            </LinkButton>
          )
        }
      >
        {def.blurb}
      </PageHeader>

      <nav aria-label={def.name} className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={cn(
              "border-b-2 px-3 py-2 text-sm transition-colors",
              t.active
                ? "border-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}{" "}
            <span className="tabular-nums text-muted-foreground">
              {done(t.list)}/{t.list.length}
            </span>
          </Link>
        ))}
      </nav>

      {all.length > 12 && (
        <BankFilters
          key={showQuestions ? "questions" : "read"}
          path={path}
          keep={showQuestions ? { view: "questions" } : undefined}
          filters={filters}
          topics={categories.map((c) => ({ slug: c, name: c }))}
          statuses={[
            { value: "NOT_STARTED", label: "Not started" },
            { value: "NEEDS_REVIEW", label: "Needs review" },
            { value: "SOLVED", label: showQuestions ? "Solved" : "Read" },
          ]}
        />
      )}

      <ContentList rows={rows} />
    </div>
  );
}
