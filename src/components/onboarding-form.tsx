"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Brain,
  Lightbulb,
  ClipboardList,
  SlidersHorizontal,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";
import { completeOnboardingAction } from "@/app/actions";
import { Button } from "./ui";
import { TopicPicker, type CategoryCount } from "./topic-picker";
import { TRACKS, TRACK_BLURB, TRACK_CATEGORIES, TRACK_THEME, type Track } from "@/data/types";
import { cn } from "@/lib/utils";

const MINUTES = [90, 120, 150, 180];

const ICONS: Record<Track, LucideIcon> = {
  "Data Analyst": BarChart3,
  "Data Science": Brain,
  "Product Management": Lightbulb,
  "Business Analyst": ClipboardList,
  Custom: SlidersHorizontal,
};

/**
 * Step one is the whole screen: five squares, nothing else.
 *
 * Asking for topics and a time budget before the visitor has said what they are
 * preparing for is asking them to make a decision they are not equipped to make
 * yet. Choosing the role first also lets step two arrive already filled in, so
 * most people never touch it.
 */
export function OnboardingForm({
  counts,
  track: initialTrack,
}: {
  counts: CategoryCount[];
  track: Track;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [track, setTrack] = useState<Track>(initialTrack);
  const [focus, setFocus] = useState<string[]>([...(TRACK_CATEGORIES[initialTrack] ?? [])]);
  const [dailyMinutes, setDailyMinutes] = useState(150);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function pick(t: Track) {
    setTrack(t);
    setFocus(t === "Custom" ? [] : [...TRACK_CATEGORIES[t]]);
    setStep(2);
  }

  const nothingPicked = focus.length === 0;

  function finish() {
    setError(null);
    start(async () => {
      const r = await completeOnboardingAction({ focusCategories: focus, dailyMinutes, track });
      if (r.ok) router.push("/today");
      else setError(r.error);
    });
  }

  if (step === 1) {
    return (
      <div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TRACKS.map((t) => {
            const Icon = ICONS[t];
            return (
              <button
                key={t}
                type="button"
                onClick={() => pick(t)}
                style={{ "--primary": TRACK_THEME[t].primary } as React.CSSProperties}
                className={cn(
                  "group flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border-2 p-4 text-center transition-all",
                  "border-border hover:-translate-y-0.5 hover:border-primary hover:bg-primary/5",
                  track === t && "border-primary bg-primary/10",
                )}
              >
                <span className="flex size-12 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                  <Icon className="size-6" />
                </span>
                <span className="text-sm font-semibold leading-tight">{t}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          You can change this any time, and each one keeps its own plan.
        </p>
      </div>
    );
  }

  return (
    <div
      className="space-y-8"
      style={{ "--primary": TRACK_THEME[track].primary } as React.CSSProperties}
    >
      <button
        type="button"
        onClick={() => setStep(1)}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to tracks
      </button>

      <section>
        <h2 className="text-sm font-semibold">
          {track === "Custom" ? "Pick your topics" : `${track} — confirm your topics`}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {track === "Custom"
            ? "Choose anything from any track. This selection is your track."
            : `${TRACK_BLURB[track]} Already set up for you — adjust only if you want to.`}
        </p>
        <div className="mt-4">
          <TopicPicker
            selected={focus}
            onChange={setFocus}
            counts={counts}
            emptyMeansAll={track !== "Custom"}
          />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold">How long a day?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A ceiling, not a target — the plan aims to land comfortably inside it.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MINUTES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDailyMinutes(m)}
              className={cn(
                "rounded-md border px-4 py-2 text-sm transition-colors",
                dailyMinutes === m
                  ? "border-primary bg-primary/10 font-medium text-primary"
                  : "border-border hover:bg-accent",
              )}
            >
              {m} min
            </button>
          ))}
        </div>
      </section>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={finish} disabled={pending || nothingPicked}>
          {pending ? "Building your plan…" : "Start practising"}
        </Button>
        {nothingPicked && (
          <span className="text-xs text-muted-foreground">Pick at least one topic.</span>
        )}
      </div>
    </div>
  );
}
