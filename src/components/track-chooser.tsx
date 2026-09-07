"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Brain,
  Lightbulb,
  ClipboardList,
  SlidersHorizontal,
  Check,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { setActiveTrackAction } from "@/app/actions";
import { cn } from "@/lib/utils";
import { Meter } from "./ui";

const ICONS: Record<string, LucideIcon> = {
  "Data Analyst": BarChart3,
  "Data Science": Brain,
  "Product Management": Lightbulb,
  "Business Analyst": ClipboardList,
  Custom: SlidersHorizontal,
};

const TILE: Record<string, string> = {
  "Data Analyst": "text-sky-400 border-sky-500/25 bg-sky-500/10",
  "Data Science": "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
  "Product Management": "text-amber-400 border-amber-500/25 bg-amber-500/10",
  "Business Analyst": "text-violet-400 border-violet-500/25 bg-violet-500/10",
  Custom: "text-muted-foreground border-border bg-secondary/60",
};

export type TrackCardData = {
  track: string;
  blurb: string;
  categories: string[];
  questionCount: number;
  dailyMinutes: number;
  todayDone: number | null;
  todayTotal: number | null;
};

export function TrackChooser({ active, cards }: { active: string; cards: TrackCardData[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [, start] = useTransition();

  function choose(track: string) {
    if (track === active) {
      router.push("/today");
      return;
    }
    setBusy(track);
    start(async () => {
      const r = await setActiveTrackAction(track);
      setBusy(null);
      if (r.ok) router.push("/today");
    });
  }

  return (
    <div className="space-y-3">
      {cards.map((c) => {
        const Icon = ICONS[c.track] ?? SlidersHorizontal;
        const isActive = c.track === active;
        const started = c.todayTotal !== null && c.todayTotal > 0;
        const pct = started ? ((c.todayDone ?? 0) / c.todayTotal!) * 100 : 0;
        const empty = c.categories.length === 0;

        return (
          <button
            key={c.track}
            type="button"
            onClick={() => choose(c.track)}
            disabled={busy !== null}
            className={cn(
              "surface group flex w-full flex-col gap-4 p-5 text-left transition-colors sm:flex-row sm:items-center",
              isActive ? "border-primary/50 bg-primary/5" : "hover:border-primary/40",
              busy && busy !== c.track && "opacity-50",
            )}
          >
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-lg border",
                TILE[c.track],
              )}
            >
              <Icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight">{c.track}</h2>
                {isActive && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                    <Check className="size-3" />
                    Currently preparing
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.blurb}</p>

              {empty ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  No topics chosen yet — pick this to set it up.
                </p>
              ) : (
                <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground/70">
                  {c.categories.join(" · ")}
                </p>
              )}

              {started && (
                <div className="mt-3 flex max-w-xs items-center gap-2">
                  <Meter value={pct} className="h-1.5 flex-1" />
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {c.todayDone}/{c.todayTotal} today
                  </span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-5">
              <div className="text-left sm:text-right">
                <div className="text-2xl font-semibold tabular-nums">{c.questionCount}</div>
                <div className="text-[11px] text-muted-foreground">
                  questions · {c.dailyMinutes}m/day
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-primary">
                {busy === c.track ? "Switching…" : isActive ? "Continue" : "Switch"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
