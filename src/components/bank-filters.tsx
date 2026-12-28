"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Filters = { q?: string; topic?: string; difficulty?: string; status?: string };

const control =
  "h-9 rounded-md border border-border bg-card px-2 text-sm focus:border-primary focus:outline-none";

/**
 * One row of controls, replacing a card of every topic as a chip — sixteen of
 * them for SQL, which pushed the questions themselves off the screen. State
 * stays in the URL so results remain linkable and Back works.
 */
export function BankFilters({
  path,
  keep,
  filters,
  topics,
  statuses,
}: {
  path: string;
  /** Other query values to carry along, such as which tab is open. */
  keep?: Record<string, string>;
  filters: Filters;
  topics: { slug: string; name: string }[];
  statuses: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [q, setQ] = useState(filters.q ?? "");

  function apply(patch: Filters) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...keep, ...filters, q, ...patch })) if (v) params.set(k, v);
    const qs = params.toString();
    router.push(qs ? `${path}?${qs}` : path, { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          apply({});
        }}
        className="relative min-w-[12rem] flex-1"
      >
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search titles, then press Enter"
          aria-label="Search this topic"
          className={cn(control, "w-full pl-8")}
        />
      </form>

      <div className="flex rounded-md border border-border bg-card p-0.5" role="group" aria-label="Difficulty">
        {["", "Easy", "Medium", "Hard"].map((d) => (
          <button
            type="button"
            key={d || "all"}
            aria-pressed={(filters.difficulty ?? "") === d}
            onClick={() => apply({ difficulty: d })}
            className={cn(
              "rounded px-2.5 py-1 text-xs transition-colors",
              (filters.difficulty ?? "") === d
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {d || "All"}
          </button>
        ))}
      </div>

      <select
        value={filters.topic ?? ""}
        onChange={(e) => apply({ topic: e.target.value })}
        aria-label="Subtopic"
        className={cn(control, "max-w-[14rem]")}
      >
        <option value="">All subtopics</option>
        {topics.map((t) => (
          <option key={t.slug} value={t.slug}>
            {t.name}
          </option>
        ))}
      </select>

      <select
        value={filters.status ?? ""}
        onChange={(e) => apply({ status: e.target.value })}
        aria-label="Status"
        className={control}
      >
        <option value="">Any status</option>
        {statuses.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
