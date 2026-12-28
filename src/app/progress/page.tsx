import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProgressTabs } from "@/components/progress-tabs";
import { currentStreak, formatDuration, categoryProgress, topicsToWorkOn, type CategoryProgress } from "@/lib/stats";
import { prisma } from "@/lib/db";
import { activeTrackFor, trackSettings } from "@/lib/plan-service";
import { OUTCOME_LABELS, type Outcome } from "@/lib/mastery";
import { byPriority } from "@/lib/priority";
import { TRACK_CATEGORIES, type Track } from "@/data/types";
import { EmptyState, LinkButton, Meter } from "@/components/ui";
import { categorySlug } from "@/lib/utils";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Where you stand on the track you are preparing for, and what to do about it. */
export default async function ProgressPage() {
  const user = await requireUserPage("/progress");
  const track = await activeTrackFor(user.id);
  const [all, config, streak, answered, timed, recent] = await Promise.all([
    categoryProgress(user.id),
    trackSettings(user.id, track),
    currentStreak(user.id),
    prisma.attempt.count({ where: { userId: user.id } }),
    prisma.attempt.aggregate({ where: { userId: user.id, timed: true }, _sum: { seconds: true } }),
    prisma.attempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { question: { select: { title: true } } },
    }),
  ]);

  const mine: string[] =
    track === "Custom" ? config.focusCategories : TRACK_CATEGORIES[track as Track];
  const inTrack = byPriority(track, mine).flatMap((m) => all.filter((c) => c.category === m));
  const others = all.filter((c) => !mine.includes(c.category));
  const solved = inTrack.reduce((n, c) => n + c.solved, 0);
  const total = inTrack.reduce((n, c) => n + c.total, 0);
  const next = await topicsToWorkOn(user.id, mine);
  const seconds = timed._sum.seconds ?? 0;

  return (
    <div className="space-y-8">
      <ProgressTabs active="/progress" />

      <section className="grid items-center gap-x-12 gap-y-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-sm text-muted-foreground">{track}</p>
          <p className="mt-1">
            <span className="text-5xl font-semibold tracking-tight">{solved}</span>{" "}
            <span className="text-lg text-muted-foreground">of {total} questions solved</span>
          </p>
          <Meter value={(solved / Math.max(1, total)) * 100} className="mt-4" />
        </div>
        <dl className="grid grid-cols-3 divide-x divide-border">
          <Figure label="day streak" value={streak.current} note={`best ${streak.longest}`} />
          <Figure label="answers" value={answered} note="all tracks" />
          <Figure label="timed study" value={seconds >= 60 ? formatDuration(seconds) : "0m"} note="all tracks" />
        </dl>
      </section>

      {next.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold tracking-tight">Work on next</h2>
          <p className="mb-3 mt-0.5 text-sm text-muted-foreground">
            Topics you found hard, then ones you have not opened yet.
          </p>
          <div className="surface divide-y divide-border overflow-hidden">
            {next.map((t) => (
              <Link
                key={t.key}
                href={`/bank/${categorySlug(t.category)}?topic=${t.key}`}
                className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{t.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {t.label === t.category ? "" : `${t.category} · `}
                    {t.attempted > 0 ? `${t.attempted} of ${t.total} tried` : `${t.total} questions, not started`}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                  Practise
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold tracking-tight">By topic</h2>
        <Topics rows={inTrack} />
        {others.length > 0 && (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
              Topics outside {track === "Custom" ? "your track" : track}
            </summary>
            <div className="mt-4">
              <Topics rows={others} />
            </div>
          </details>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold tracking-tight">Latest answers</h2>
        {recent.length === 0 ? (
          <EmptyState
            title="Nothing answered yet"
            body="Your first answer will show up here."
            action={<LinkButton href="/today">Open today&rsquo;s set</LinkButton>}
          />
        ) : (
          <div className="surface divide-y divide-border overflow-hidden">
            {recent.map((a) => (
              <Link
                key={a.id}
                href={`/question/${a.questionId}`}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 py-3 text-sm transition-colors hover:bg-accent"
              >
                <span className="font-medium">{a.question.title}</span>
                <span className="text-xs text-muted-foreground">
                  {OUTCOME_LABELS[a.outcome as Outcome] ?? a.outcome} ·{" "}
                  {a.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Figure({ label, value, note }: { label: string; value: React.ReactNode; note: string }) {
  return (
    <div className="flex flex-col-reverse px-4 first:pl-0">
      <dt className="text-sm text-muted-foreground">
        {label}
        <span className="block text-xs">{note}</span>
      </dt>
      <dd className="text-2xl font-semibold">{value}</dd>
    </div>
  );
}

function Topics({ rows }: { rows: CategoryProgress[] }) {
  return (
    <div className="grid gap-x-10 gap-y-1 sm:grid-cols-2">
      {rows.map((c) => (
        <Link
          key={c.category}
          href={`/bank/${categorySlug(c.category)}`}
          className="group -mx-2 rounded-md px-2 py-2.5 hover:bg-accent"
        >
          <span className="flex items-baseline justify-between text-sm">
            <span className="font-medium group-hover:text-primary">{c.category}</span>
            <span className="tabular-nums text-muted-foreground">
              {c.solved} of {c.total}
            </span>
          </span>
          <Meter value={(c.solved / Math.max(1, c.total)) * 100} className="mt-1.5 h-1.5" />
        </Link>
      ))}
    </div>
  );
}
