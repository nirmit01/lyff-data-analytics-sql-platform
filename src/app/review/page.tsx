import { formatDuration, trackPerformance, weeklyReview } from "@/lib/stats";
import { Card, CardContent, CardHeader, CardTitle, Meter, Stat } from "@/components/ui";
import { OUTCOME_LABELS, type Outcome } from "@/lib/mastery";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const user = await requireUserPage("/review");
  const [thisWeek, lastWeek, tracks] = await Promise.all([
    weeklyReview(user.id, 0),
    weeklyReview(user.id, 1),
    trackPerformance(user.id),
  ]);

  const delta = thisWeek.totalSeconds - lastWeek.totalSeconds;
  const completionPct = thisWeek.planned
    ? Math.round((thisWeek.completed / thisWeek.planned) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="stat-label">Insight</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Weekly Review</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {thisWeek.weekStart} → {thisWeek.weekEnd}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Study time"
          value={formatDuration(thisWeek.totalSeconds)}
          hint={
            lastWeek.totalSeconds
              ? `${delta >= 0 ? "+" : ""}${formatDuration(Math.abs(delta))} vs last week`
              : "no prior week"
          }
        />
        <Stat label="Days active" value={`${thisWeek.daysActive} / 7`} />
        <Stat
          label="Tasks completed"
          value={`${thisWeek.completed} / ${thisWeek.planned}`}
          hint={`${completionPct}% of what was planned`}
        />
        <Stat
          label="Questions attempted"
          value={thisWeek.byCategory.reduce((s, c) => s + c.count, 0)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>By track — this week and overall</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {tracks.map((t) => (
            <div key={t.track} className="rounded-md border border-border p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium">{t.track}</span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {t.mastery}% mastery
                </span>
              </div>
              <Meter
                value={t.mastery}
                className="mt-2 h-1.5"
                barClassName={t.mastery < 30 ? "bg-hard" : t.mastery < 60 ? "bg-medium" : "bg-easy"}
              />
              <dl className="mt-3 space-y-1 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Solved overall</dt>
                  <dd className="tabular-nums">
                    {t.solved} / {t.total}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Attempts this week</dt>
                  <dd className="tabular-nums">{t.attemptsThisWeek}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Time this week</dt>
                  <dd className="tabular-nums">{formatDuration(t.secondsThisWeek)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Today</dt>
                  <dd className="tabular-nums">
                    {t.attemptsToday} attempt{t.attemptsToday === 1 ? "" : "s"} ·{" "}
                    {formatDuration(t.secondsToday)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
          <p className="text-xs text-muted-foreground sm:col-span-2">
            Statistics, probability and Python count toward both tracks, because both interviews
            test them — so these two figures are not meant to add up to your overall total.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>By category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {thisWeek.byCategory.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing logged this week yet.</p>
            ) : (
              thisWeek.byCategory.map((c) => (
                <div key={c.category} className="flex items-center gap-3">
                  <span className="w-32 shrink-0 text-sm">{c.category}</span>
                  <Meter
                    value={
                      (c.count /
                        Math.max(1, Math.max(...thisWeek.byCategory.map((x) => x.count)))) *
                      100
                    }
                    className="h-1.5 flex-1"
                  />
                  <span className="w-8 shrink-0 text-right text-sm tabular-nums">{c.count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How it went</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.keys(thisWeek.outcomes).length === 0 ? (
              <p className="text-sm text-muted-foreground">No attempts recorded this week.</p>
            ) : (
              (Object.keys(OUTCOME_LABELS) as Outcome[]).map((o) => (
                <div key={o} className="flex items-center justify-between text-sm">
                  <span>{OUTCOME_LABELS[o]}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {thisWeek.outcomes[o] ?? 0}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weakest areas — next week&rsquo;s emphasis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {thisWeek.weakestAreas.map((w, i) => (
            <div key={w.label}>
              <div className="flex items-center justify-between text-sm">
                <span>
                  <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                  {w.label}
                </span>
                <span className="tabular-nums text-muted-foreground">{w.mastery}% mastery</span>
              </div>
              <Meter
                value={w.mastery}
                className="mt-1 h-1.5"
                barClassName={w.mastery < 30 ? "bg-hard" : w.mastery < 60 ? "bg-medium" : "bg-easy"}
              />
            </div>
          ))}
          <p className="pt-2 text-xs text-muted-foreground">
            These feed straight back into the scheduler — the daily plan already weights weakness at
            20% of the priority score, and shifts a whole slot when the gap between your strongest and
            weakest area gets large.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
