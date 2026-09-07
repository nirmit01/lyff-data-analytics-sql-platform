"use client";

import { cn } from "@/lib/utils";
import { CATEGORY_ORDER, TRACKS, TRACK_CATEGORIES, type Category } from "@/data/types";

export type CategoryCount = { category: string; total: number };

const BLURB: Record<string, string> = {
  SQL: "Joins, window functions, business analytics queries",
  Excel: "Formulas, lookups, pivots, Power Query",
  "Power BI": "DAX, evaluation context, modelling, RLS",
  Tableau: "LOD expressions, filter order, dashboards",
  "Root Cause": "Decompose a metric drop and prove the cause",
  Statistics: "Hypothesis testing, A/B testing, regression",
  Probability: "Bayes, distributions, expectation, puzzles",
  Python: "pandas, NumPy, data cleaning",
  Guesstimate: "Market sizing and estimation",
  DSA: "Arrays, hashing, trees, graphs, DP",
  ML: "Model evaluation, regularisation, feature prep",
};

/**
 * Which categories the daily plan may draw from.
 *
 * An empty selection means "everything" rather than "nothing" — that is what a
 * brand-new account and every pre-existing one already has, and a plan with no
 * eligible questions would be worse than no preference at all.
 */
export function TopicPicker({
  selected,
  onChange,
  counts,
  emptyMeansAll = true,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
  counts: CategoryCount[];
  /**
   * Whether an empty selection means "everything" or "nothing yet".
   *
   * True for the named tracks, where no explicit narrowing means no
   * restriction. False for Custom, where the selection IS the track: there,
   * empty has to mean empty, or the first click reads as a REMOVAL from a list
   * the user never chose — which is exactly how picking two topics produced a
   * ten-topic plan.
   */
  emptyMeansAll?: boolean;
}) {
  const totalFor = (c: string) => counts.find((x) => x.category === c)?.total ?? 0;
  const available = CATEGORY_ORDER.filter((c) => totalFor(c) > 0);
  const isOn = (c: string) =>
    emptyMeansAll && selected.length === 0 ? true : selected.includes(c);

  const toggle = (c: string) => {
    // Materialise "everything" into a concrete list before removing from it,
    // otherwise the first click would read as selecting a single category.
    const base = emptyMeansAll && selected.length === 0 ? [...available] : selected;
    const next = base.includes(c) ? base.filter((x) => x !== c) : [...base, c];
    onChange(emptyMeansAll && next.length === available.length ? [] : next);
  };

  const selectedCount = available.filter(isOn).length;
  const questionCount = available.filter(isOn).reduce((s, c) => s + totalFor(c), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Preset
          label="Everything"
          active={emptyMeansAll ? selected.length === 0 : selected.length === available.length}
          onClick={() => onChange(emptyMeansAll ? [] : [...available])}
        />
        {TRACKS.map((t) => {
          const cats = TRACK_CATEGORIES[t].filter((c) => available.includes(c));
          const active =
            selected.length > 0 &&
            selected.length === cats.length &&
            cats.every((c) => selected.includes(c));
          return (
            <Preset key={t} label={t} active={active} onClick={() => onChange([...cats])} />
          );
        })}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {available.map((c) => {
          const on = isOn(c);
          return (
            <button
              key={c}
              type="button"
              onClick={() => toggle(c)}
              aria-pressed={on}
              className={cn(
                "flex items-start gap-3 rounded-md border p-3 text-left transition-colors",
                on ? "border-primary bg-primary/10" : "border-border hover:bg-accent",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground",
                )}
                aria-hidden
              >
                {on ? "✓" : ""}
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">{c}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {totalFor(c)}
                  </span>
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {BLURB[c] ?? ""}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        {selectedCount} of {available.length} topics · {questionCount} questions in scope
        {emptyMeansAll && selected.length === 0 && " (everything)"}
        {selectedCount === 0 && " — pick at least one, or the plan has nothing to draw from."}
      </p>
    </div>
  );
}

function Preset({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
        active ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-accent",
      )}
    >
      {label}
    </button>
  );
}

export type { Category };
