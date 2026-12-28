import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { getContent } from "@/lib/deep-dive-service";
import { Badge, LinkButton, PageHeader } from "@/components/ui";
import { CodeBlock, Prose } from "@/components/deep-dive/prose";
import { ProgressiveReveal } from "@/components/deep-dive/progressive-reveal";
import { FinishBar, SaveButton } from "@/components/deep-dive/finish-bar";
import { SOURCE_TYPE_HELP, SOURCE_TYPE_LABEL, type SourceType } from "@/data/deep-dive/types";
import { DD_TYPE_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";

const reading = "text-[15px] leading-7";

export default async function ContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUserPage(`/library/content/${id}`);
  const item = await getContent(user.id, id);
  if (!item) notFound();

  const isConcept = item.contentType === "CONCEPT" || item.contentType === "INDUSTRY_PRIMER";
  // If no source supplied an official answer, ours has to be labelled as ours.
  const answerIsOurs = !item.sources.some((s) => s.sourceType === "CASEBOOK");
  const facts = [
    item.category,
    item.difficulty,
    item.company && `asked at ${item.company}`,
    item.role,
    item.year,
    item.framework && `framework: ${item.framework}`,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title={item.title}
        back={{
          href: `/library/${item.section}${isConcept ? "" : "?view=questions"}`,
          label: item.sectionDef?.name ?? "Library",
        }}
        action={<SaveButton contentId={item.id} saved={item.progress?.bookmarked ?? false} />}
      >
        {facts.join(" · ")}
      </PageHeader>

      {item.questionId && (
        <div className="surface flex flex-wrap items-center justify-between gap-3 border-primary/40 bg-primary/5 px-5 py-4">
          <p className="text-sm">This question is in Practice. Answer it there and it counts.</p>
          <LinkButton href={`/question/${item.questionId}`} size="sm">
            Answer it
            <ArrowRight className="size-4" />
          </LinkButton>
        </div>
      )}

      <article className="surface space-y-7 p-5 sm:p-7">
        {item.question && (
          <p className="whitespace-pre-wrap text-lg leading-relaxed">{item.question}</p>
        )}

        {isConcept ? (
          <>
            <Prose className={reading}>{item.explanation}</Prose>
            {item.example && (
              <Block title="Example">
                <Prose className={reading}>{item.example}</Prose>
              </Block>
            )}
            {item.code.length > 0 && (
              <Block title="In practice">
                <div className="space-y-3">
                  {item.code.map((c, i) => (
                    <CodeBlock key={i} lang={c.lang} label={c.label} code={c.code} />
                  ))}
                </div>
              </Block>
            )}
          </>
        ) : (
          <ProgressiveReveal
            contentId={item.id}
            hint={item.hint}
            interviewAnswer={item.interviewAnswer}
            detailedExplanation={item.detailedExplanation}
            code={item.code}
            alreadyRevealed={item.progress?.revealed ?? false}
            answerIsOurs={answerIsOurs}
          />
        )}

        {isConcept && <Bullets title="Common mistakes" items={item.commonMistakes} />}
        {isConcept && <Bullets title="What they ask next" items={item.followUps} />}
      </article>

      {!item.questionId && (
        <FinishBar
          contentId={item.id}
          reading={isConcept}
          status={(item.progress?.status ?? "NOT_STARTED") as "NOT_STARTED"}
          next={item.next}
        />
      )}

      {!isConcept && (item.commonMistakes.length > 0 || item.followUps.length > 0) && (
        <details className="surface p-5">
          <summary className="cursor-pointer text-sm font-medium">
            Common mistakes and follow-ups
          </summary>
          <div className="mt-5 space-y-6">
            <Bullets title="Common mistakes" items={item.commonMistakes} />
            <Bullets title="What they ask next" items={item.followUps} />
          </div>
        </details>
      )}

      {item.related.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">Related</h2>
          <div className="surface divide-y divide-border overflow-hidden">
            {item.related.map((r) => (
              <Link
                key={r.id}
                href={r.href}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-accent"
              >
                <span className="min-w-0 flex-1">{r.title}</span>
                <Badge className="shrink-0">{DD_TYPE_LABEL[r.contentType]}</Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      <details className="surface p-5 text-sm">
        <summary className="cursor-pointer font-medium">
          Where this comes from
          {!isConcept && (
            <span className="font-normal text-muted-foreground">
              {" "}
              · {SOURCE_TYPE_LABEL[item.sourceType as SourceType] ?? item.sourceType}
            </span>
          )}
        </summary>
        <div className="mt-4 space-y-3">
          {!isConcept && (
            <p className="text-muted-foreground">
              {SOURCE_TYPE_HELP[item.sourceType as SourceType]}
              {!item.company && " No company is named, because no source names one."}
            </p>
          )}
          {item.sources.map((s) => (
            <div key={s.id} className="border-t border-border pt-3">
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-medium text-primary hover:underline"
                >
                  {s.name} ↗
                </a>
              ) : (
                <span className="font-medium">{s.name}</span>
              )}
              <p className="text-xs text-muted-foreground">
                {[s.title, s.page != null && `page ${s.page}`].filter(Boolean).join(", ")}
              </p>
              {s.evidence && <p className="mt-1 text-xs text-muted-foreground">{s.evidence}</p>}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Block title={title}>
      <ul className={`ml-5 list-disc space-y-1.5 marker:text-muted-foreground ${reading}`}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </Block>
  );
}
