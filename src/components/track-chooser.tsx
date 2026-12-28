"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { setActiveTrackAction } from "@/app/actions";
import { cn } from "@/lib/utils";
import { TrackIcon } from "./track-icon";
import { Badge } from "./ui";

export type TrackCardData = {
  track: string;
  blurb: string;
  topics: string[];
  questionCount: number;
  dailyMinutes: number;
  todayDone: number;
  todayTotal: number;
};

export function TrackChooser({ active, cards }: { active: string; cards: TrackCardData[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  function choose(card: TrackCardData) {
    // A Custom track with no topics has nothing to schedule from yet.
    const to = card.topics.length === 0 ? "/settings" : "/today";
    if (card.track === active) return router.push(to);
    setBusy(card.track);
    setError(null);
    start(async () => {
      const r = await setActiveTrackAction(card.track);
      setBusy(null);
      if (r.ok) router.push(to);
      else setError(r.error);
    });
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-hard">{error}</p>}
      {cards.map((c) => {
        const isActive = c.track === active;
        const empty = c.topics.length === 0;
        return (
          <button
            key={c.track}
            type="button"
            data-track={c.track}
            onClick={() => choose(c)}
            disabled={busy !== null}
            className={cn(
              "surface group flex w-full items-center gap-4 p-4 text-left transition-colors sm:p-5",
              isActive ? "border-primary bg-primary/5" : "hover:border-primary/60",
              busy && busy !== c.track && "opacity-50",
            )}
          >
            <TrackIcon track={c.track} className="size-11 self-start sm:self-center" />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-lg font-semibold tracking-tight">{c.track}</span>
                {isActive && (
                  <Badge className="border-primary/30 bg-primary/10 text-primary">Current</Badge>
                )}
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{c.blurb}</span>
              <span className="mt-1.5 block text-sm tabular-nums">
                {empty
                  ? "No topics chosen yet"
                  : `${c.questionCount} questions, ${c.dailyMinutes} min a day`}
                {c.todayTotal > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {c.todayDone} of {c.todayTotal} done today
                  </span>
                )}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
              <span className="hidden sm:inline">
                {busy === c.track ? "Switching…" : empty ? "Set up" : isActive ? "Continue" : "Switch"}
              </span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
