"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { TRACKS, TRACK_CATEGORIES, type Category } from "@/data/types";

export type CategoryCount = { category: string; total: number };

/**
 * Which topics the daily set may draw from.
 *
 * `selected` is always the literal list. It used to be able to mean "everything"
 * by being empty, which made the first click on an untouched track read as a
 * removal; the forms now translate that at the edges instead.
 */
export function TopicPicker({
  topics,
  selected,
  onChange,
  counts,
  presets = false,
}: {
  /** What may be chosen from. A named track only ever schedules its own topics. */
  topics: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  counts: CategoryCount[];
  /** Offer each track's topics as a starting point. For Custom. */
  presets?: boolean;
}) {
  const totals = new Map(counts.map((c) => [c.category, c.total]));
  const chosen = topics.filter((t) => selected.includes(t));
  const questions = chosen.reduce((n, t) => n + (totals.get(t) ?? 0), 0);

  function toggle(topic: string) {
    onChange(topics.filter((t) => (t === topic ? !selected.includes(t) : selected.includes(t))));
  }

  return (
    <div className="space-y-4">
      {presets && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-muted-foreground">Start from</span>
          {TRACKS.filter((t) => t !== "Custom").map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onChange(topics.filter((c) => TRACK_CATEGORIES[t].includes(c as Category)))}
              className="py-1 text-primary hover:underline"
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="Topics">
        {topics.map((t) => {
          const on = selected.includes(t);
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(t)}
              className={cn(
                "flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors",
                on
                  ? "border-primary bg-primary/10 font-medium"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
              )}
            >
              <Check className={cn("size-4", on ? "text-primary" : "text-muted-foreground/30")} />
              {t}
              <span className="text-xs font-normal tabular-nums text-muted-foreground">
                {totals.get(t) ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-sm text-muted-foreground">
        {chosen.length === 0
          ? "Pick at least one topic."
          : `${chosen.length} of ${topics.length} topics, ${questions} questions to draw from.`}
      </p>
    </div>
  );
}
