import { Flame, Check, Clock } from "lucide-react";

/**
 * A miniature of the real product, for the sign-in and landing pages.
 *
 * Rendered rather than a screenshot on purpose: it is built from the same
 * tokens as the app, so it themes with the rest of the page, stays sharp at any
 * size, needs no asset pipeline, and cannot drift out of date the way a
 * captured PNG does. It shows a plan mid-session, which is the thing the
 * product actually does — describing that in prose is what the old panel did,
 * and it read as a wall of text.
 */
const ROWS = [
  { category: "SQL", title: "Top three products per category", minutes: 20, done: true },
  { category: "Excel", title: "Index/Match across two sheets", minutes: 15, done: true },
  { category: "Statistics", title: "Design an A/B test end to end", minutes: 15, done: false },
  { category: "Root Cause", title: "Conversion down 20% — find why", minutes: 20, done: false },
];

const TONE: Record<string, string> = {
  SQL: "bg-violet-500/15 text-violet-500 border-violet-500/25",
  Excel: "bg-green-500/15 text-green-600 border-green-500/25",
  Statistics: "bg-orange-500/15 text-orange-500 border-orange-500/25",
  "Root Cause": "bg-fuchsia-500/15 text-fuchsia-500 border-fuchsia-500/25",
};

export function ProductPreview() {
  return (
    <div
      aria-label="A preview of a daily plan in LYFF"
      role="img"
      className="w-full max-w-md rounded-xl border border-border bg-card p-4 shadow-2xl"
    >
      {/* header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Flame className="size-4 text-medium" />
          <span className="text-sm font-semibold">Day 12</span>
          <span className="rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
            Data Analyst
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground">2 of 4 done</span>
      </div>

      {/* budget bar */}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Today&rsquo;s session</span>
          <span className="tabular-nums">70 / 150 min</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full w-[47%] rounded-full bg-primary" />
        </div>
      </div>

      {/* rows */}
      <div className="mt-3 space-y-1.5">
        {ROWS.map((r) => (
          <div
            key={r.title}
            className="flex items-center gap-2 rounded-md border border-border px-2.5 py-2"
          >
            <span
              className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-medium ${TONE[r.category]}`}
            >
              {r.category}
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-[11px] ${r.done ? "text-muted-foreground line-through" : ""}`}
            >
              {r.title}
            </span>
            {r.done ? (
              <Check className="size-3 shrink-0 text-easy" />
            ) : (
              <span className="flex shrink-0 items-center gap-0.5 text-[10px] tabular-nums text-muted-foreground">
                <Clock className="size-2.5" />
                {r.minutes}m
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-md bg-secondary/60 px-2.5 py-2 text-[10px] leading-relaxed text-muted-foreground">
        Anything you don&rsquo;t finish moves to tomorrow. Anything you solve makes room for
        something new.
      </div>
    </div>
  );
}
