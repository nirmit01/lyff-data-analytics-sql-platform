import Link from "next/link";
import { patternCoverage } from "@/lib/stats";
import { ProgressTabs } from "@/components/progress-tabs";
import { Meter } from "@/components/ui";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Row = { key: string; label: string; attempted: number; total: number };

/** The coding round: which topics and techniques you have practised so far. */
export default async function PatternsPage() {
  const user = await requireUserPage("/patterns");
  const { topics, patterns } = await patternCoverage(user.id);
  const started = patterns.filter((p) => p.attempted > 0);
  const untouched = patterns.filter((p) => p.attempted === 0);

  return (
    <div className="space-y-8">
      <ProgressTabs active="/patterns" />

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Coding topics</h2>
        <p className="mb-3 mt-0.5 text-sm text-muted-foreground">
          Questions tried in each. Open one to practise it.
        </p>
        <div className="grid gap-x-10 gap-y-1 sm:grid-cols-2">
          {topics.map((t) => (
            <Link
              key={t.key}
              href={`/bank/dsa?topic=${t.key}`}
              className="group -mx-2 rounded-md px-2 py-2.5 hover:bg-accent"
            >
              <Line row={t} />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Techniques you have used</h2>
        <p className="mb-3 mt-0.5 text-sm text-muted-foreground">
          Most coding questions are one of these in disguise. Weakest first.
        </p>
        {started.length > 0 ? (
          <div className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {started.map((p) => (
              <Line key={p.key} row={p} />
            ))}
          </div>
        ) : (
          <p className="text-sm">None yet. They appear as you answer coding questions.</p>
        )}
        {untouched.length > 0 && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
              {untouched.length} you have not tried
            </summary>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {untouched.map((p) => p.label).join(", ")}
            </p>
          </details>
        )}
      </section>
    </div>
  );
}

function Line({ row }: { row: Row }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium group-hover:text-primary">{row.label}</span>
        <span className="shrink-0 tabular-nums text-muted-foreground">
          {row.attempted} of {row.total}
        </span>
      </div>
      <Meter value={(row.attempted / Math.max(1, row.total)) * 100} className="mt-1.5 h-1.5" />
    </div>
  );
}
