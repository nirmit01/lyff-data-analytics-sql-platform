import { formatDuration, trackPerformance, weeklyReview } from "@/lib/stats";
import { DayColumns } from "@/components/day-columns";
import { ProgressTabs } from "@/components/progress-tabs";
import { EmptyState, LinkButton, Meter } from "@/components/ui";
import { OUTCOME_LABELS, type Outcome } from "@/lib/mastery";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

const day = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** "3 more than last week", said the way you would say it. */
function versus(now: number, before: number): string {
  if (now === before) return "same as last week";
  return `${Math.abs(now - before)} ${now > before ? "more" : "fewer"} than last week`;
}

export default async function ReviewPage() {
  const user = await requireUserPage("/review");
  const [week, last, tracks] = await Promise.all([
    weeklyReview(user.id, 0),
    weeklyReview(user.id, 1),
    trackPerformance(user.id),
  ]);

  const count = (w: typeof week) => w.days.reduce((n, d) => n + d.count, 0);
  const answered = count(week);
  const active = tracks.filter((t) => t.attemptsThisWeek > 0);

  return (
    <div className="space-y-8">
      <ProgressTabs active="/review" />

      {answered === 0 ? (
        <EmptyState
          title="Nothing answered in the last seven days"
          body="Answer one question and your week starts here."
          action={<LinkButton href="/today">Open today&rsquo;s set</LinkButton>}
        />
      ) : (
        <>
          <section className="grid items-end gap-x-12 gap-y-6 md:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-sm text-muted-foreground">
                {day(week.weekStart)} to {day(week.weekEnd)}
              </p>
              <p className="mt-1">
                <span className="text-5xl font-semibold tracking-tight">{answered}</span>{" "}
                <span className="text-lg text-muted-foreground">
                  {answered === 1 ? "answer" : "answers"}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">{versus(answered, count(last))}</p>
              <ul className="mt-5 space-y-1.5 text-sm">
                <li>Practised on {week.daysActive} of 7 days</li>
                {week.planned > 0 && (
                  <li>
                    Finished {week.completed} of {week.planned} daily questions
                  </li>
                )}
                {week.totalSeconds >= 60 && <li>{formatDuration(week.totalSeconds)} on the clock</li>}
              </ul>
            </div>
            <div>
              <h2 className="mb-3 text-sm font-semibold">Answers each day</h2>
              <DayColumns days={week.days} />
            </div>
          </section>

          <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">How it went</h2>
              <Bars
                rows={(Object.keys(OUTCOME_LABELS) as Outcome[]).map((o) => ({
                  label: OUTCOME_LABELS[o],
                  value: week.outcomes[o] ?? 0,
                }))}
              />
            </section>
            <section>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">What you practised</h2>
              <Bars rows={week.byCategory.map((c) => ({ label: c.category, value: c.count }))} />
            </section>
          </div>

          {active.length > 1 && (
            <section>
              <h2 className="text-lg font-semibold tracking-tight">Towards each track</h2>
              <p className="mb-3 mt-0.5 text-sm text-muted-foreground">
                Shared topics count in every track that tests them, so these overlap.
              </p>
              <div className="surface overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="px-4 py-2.5 font-medium">Track</th>
                      <th className="px-4 py-2.5 text-right font-medium">This week</th>
                      <th className="px-4 py-2.5 text-right font-medium">Solved in all</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {active.map((t) => (
                      <tr key={t.track}>
                        <td className="px-4 py-2.5 font-medium">{t.track}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">{t.attemptsThisWeek}</td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {t.solved} of {t.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between text-sm">
            <span>{r.label}</span>
            <span className="tabular-nums text-muted-foreground">{r.value}</span>
          </div>
          <Meter value={(r.value / max) * 100} className="mt-1.5 h-1.5" />
        </li>
      ))}
    </ul>
  );
}
