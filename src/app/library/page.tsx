import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { libraryOverview } from "@/lib/deep-dive-service";
import { activeTrackFor } from "@/lib/plan-service";
import { LinkButton, Meter, PageHeader } from "@/components/ui";
import { DOMAIN_LABEL } from "@/data/deep-dive/types";

export const dynamic = "force-dynamic";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Every topic with something to read, one click from its reading. */
export default async function LibraryPage() {
  const user = await requireUserPage("/library");
  const [{ byDomain, saved, lastTopic }, track] = await Promise.all([
    libraryOverview(user.id),
    activeTrackFor(user.id),
  ]);
  if (track === "Product Management") byDomain.sort((a) => (a.domain === "PRODUCT" ? -1 : 0));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Library"
        action={
          saved > 0 && (
            <LinkButton href="/library/saved" variant="outline" size="sm">
              <Bookmark className="size-4" />
              Saved ({saved})
            </LinkButton>
          )
        }
      >
        Short explanations with worked examples. Read a topic, then practise it.
      </PageHeader>

      {lastTopic && (
        <Link
          href={`/library/${lastTopic.slug}`}
          className="surface group flex items-center justify-between gap-4 border-primary/40 bg-primary/5 px-5 py-4"
        >
          <span>
            <span className="block text-sm text-muted-foreground">Carry on with</span>
            <span className="block text-lg font-semibold tracking-tight">{lastTopic.name}</span>
          </span>
          <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}

      {byDomain.map((d) => (
        <section key={d.domain}>
          <h2 className="mb-3 text-lg font-semibold tracking-tight">{DOMAIN_LABEL[d.domain]}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.sections.map((s) => {
              const reading = s.conceptTotal > 0;
              const done = reading ? s.conceptDone : s.questionDone;
              const total = reading ? s.conceptTotal : s.questionTotal;
              return (
                <Link
                  key={s.slug}
                  href={`/library/${s.slug}`}
                  className="surface group flex flex-col p-4 transition-colors hover:border-primary/60"
                >
                  <span className="flex items-start justify-between gap-2 font-medium">
                    {s.name}
                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </span>
                  <span className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                    {s.blurb}
                  </span>
                  <Meter value={(done / Math.max(1, total)) * 100} className="mt-3 h-1.5" />
                  <span className="mt-2 text-xs tabular-nums text-muted-foreground">
                    {reading ? `${done} of ${total} read` : `${done} of ${total} solved`}
                    {reading && s.questionTotal > 0 && ` · ${plural(s.questionTotal, "question")}`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
