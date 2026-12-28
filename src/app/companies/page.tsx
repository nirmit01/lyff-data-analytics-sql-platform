import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, getSettings } from "@/lib/db";
import { QuestionRow } from "@/components/question-row";
import { Badge, LinkButton, PageHeader } from "@/components/ui";
import { DIFFICULTY_CLASS, STATUS_LABEL, cn } from "@/lib/utils";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

const SOLVED = new Set(["solved", "solved_quickly", "solved_with_hint", "mastered"]);
/** Google alone has hundreds; the most asked are the ones worth starting on. */
const FIRST = 40;
const BUCKETS = [
  ["tech", "Technology"],
  ["product", "Product companies"],
  ["finance", "Finance"],
  ["consulting", "Consulting"],
  ["other", "Other"],
] as const;

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string; all?: string }>;
}) {
  const { company, all } = await searchParams;
  const user = await requireUserPage("/companies");
  return company ? (
    <OneCompany slug={company} userId={user.id} all={all === "1"} />
  ) : (
    <AllCompanies userId={user.id} />
  );
}

async function AllCompanies({ userId }: { userId: string }) {
  const [companies, settings] = await Promise.all([
    prisma.company.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { questions: true } } },
    }),
    getSettings(userId),
  ]);
  const targets: string[] = JSON.parse(settings.targetCompanies || "[]");
  const stocked = companies.filter((c) => c._count.questions > 0);
  const groups = [
    { title: "Your companies", list: stocked.filter((c) => targets.includes(c.slug)) },
    ...BUCKETS.map(([bucket, title]) => ({
      title,
      list: stocked.filter((c) => c.bucket === bucket),
    })),
  ].filter((g) => g.list.length > 0);

  return (
    <div className="space-y-7">
      <PageHeader title="By company" back={{ href: "/practice", label: "Practice" }}>
        Questions people have linked to each company. A guide to what comes up, not a promise. Pick
        yours in{" "}
        <Link href="/settings" className="text-primary hover:underline">
          Settings
        </Link>{" "}
        to see their questions sooner.
      </PageHeader>

      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-3 text-lg font-semibold tracking-tight">{g.title}</h2>
          <div className="flex flex-wrap gap-2">
            {g.list.map((c) => (
              <Link
                key={c.slug}
                href={`/companies?company=${c.slug}`}
                className={cn(
                  "rounded-md border bg-card px-3 py-2 text-sm transition-colors hover:border-primary/60",
                  targets.includes(c.slug) ? "border-primary/50" : "border-border",
                )}
              >
                {c.name}{" "}
                <span className="ml-1 text-xs tabular-nums text-muted-foreground">
                  {c._count.questions}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

async function OneCompany({ slug, userId, all }: { slug: string; userId: string; all: boolean }) {
  const [company, questions] = await Promise.all([
    prisma.company.findUnique({ where: { slug } }),
    prisma.question.findMany({
      where: { companies: { some: { company: { slug } } } },
      include: { topic: true, progress: { where: { userId } } },
      orderBy: { frequencyScore: "desc" },
    }),
  ]);
  if (!company) notFound();
  const shown = all ? questions : questions.slice(0, FIRST);

  return (
    <div className="space-y-5">
      <PageHeader title={company.name} back={{ href: "/companies", label: "All companies" }}>
        {questions.length} {questions.length === 1 ? "question" : "questions"}, most asked first
      </PageHeader>
      <div className="surface divide-y divide-border overflow-hidden">
        {shown.map((q) => {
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
      {shown.length < questions.length && (
        <LinkButton href={`/companies?company=${slug}&all=1`} variant="outline" scroll={false}>
          Show all {questions.length}
        </LinkButton>
      )}
    </div>
  );
}
