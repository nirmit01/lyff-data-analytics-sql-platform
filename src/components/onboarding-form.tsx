"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { completeOnboardingAction } from "@/app/actions";
import { CATEGORY_ORDER, TRACKS, TRACK_CATEGORIES, type Track } from "@/data/types";
import { TopicPicker, type CategoryCount } from "./topic-picker";
import { TrackIcon } from "./track-icon";
import { Button, Segmented } from "./ui";

const MINUTES = [90, 120, 150, 180].map((m) => ({ value: m, label: `${m} min` }));

/**
 * Step one is the whole screen: five squares, nothing else.
 *
 * Asking for topics and time before someone has said what they are preparing
 * for is asking for a decision they cannot make yet. Choosing the role first
 * also lets step two arrive filled in, so most people never touch it. Anyone
 * who already chose on the landing page starts there.
 */
export function OnboardingForm({
  counts,
  chosen,
}: {
  counts: CategoryCount[];
  /** The track picked before signing up, if there was one. */
  chosen?: Track;
}) {
  const router = useRouter();
  const [track, setTrack] = useState<Track | undefined>(chosen);
  const [focus, setFocus] = useState<string[]>(chosen ? [...TRACK_CATEGORIES[chosen]] : []);
  const [dailyMinutes, setDailyMinutes] = useState(150);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function pick(t: Track) {
    setTrack(t);
    setFocus([...TRACK_CATEGORIES[t]]);
  }

  if (!track) {
    return (
      <>
        <h1 className="text-3xl font-semibold tracking-tight">What are you preparing for?</h1>
        <p className="mt-2 text-muted-foreground">
          You can change this any time. Each one keeps its own daily set.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {TRACKS.map((t) => (
            <button
              key={t}
              type="button"
              data-track={t}
              onClick={() => pick(t)}
              className="surface flex aspect-square flex-col items-center justify-center gap-3 p-3 text-center transition-colors hover:border-primary hover:bg-primary/5"
            >
              <TrackIcon track={t} className="size-12 [&>svg]:size-6" />
              <span className="text-sm font-semibold leading-tight">{t}</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  const custom = track === "Custom";
  const topics: string[] = (custom ? CATEGORY_ORDER : TRACK_CATEGORIES[track]).filter((c) =>
    counts.some((x) => x.category === c),
  );

  function finish() {
    if (!track) return;
    setError(null);
    start(async () => {
      const r = await completeOnboardingAction({ focusCategories: focus, dailyMinutes, track });
      if (r.ok) router.push("/today");
      else setError(r.error);
    });
  }

  return (
    <div data-track={track}>
      <button
        type="button"
        onClick={() => setTrack(undefined)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Choose a different track
      </button>
      <div className="flex items-center gap-4">
        <TrackIcon track={track} className="size-12 [&>svg]:size-6" />
        <h1 className="text-3xl font-semibold tracking-tight">
          {custom ? "Build your own track" : track}
        </h1>
      </div>

      <section className="mt-9">
        <h2 className="text-lg font-semibold tracking-tight">How long do you have each day?</h2>
        <p className="mb-3 mt-0.5 text-sm text-muted-foreground">
          Your set will finish inside this.
        </p>
        <Segmented label="Time a day" options={MINUTES} value={dailyMinutes} onChange={setDailyMinutes} />
      </section>

      <section className="mt-9">
        <h2 className="text-lg font-semibold tracking-tight">
          {custom ? "Which topics do you want?" : "Your topics"}
        </h2>
        <p className="mb-4 mt-0.5 text-sm text-muted-foreground">
          {custom ? "Mix anything from any role." : "Already chosen for you. Turn off any you don't need."}
        </p>
        <TopicPicker topics={topics} selected={focus} onChange={setFocus} counts={counts} presets={custom} />
      </section>

      {error && <p className="mt-6 text-sm text-hard">{error}</p>}
      <Button
        size="lg"
        className="mt-8 w-full sm:w-auto"
        onClick={finish}
        disabled={pending || focus.length === 0}
      >
        {pending ? "Building your first set…" : "Build my first set"}
        {!pending && <ArrowRight className="size-4" />}
      </Button>
    </div>
  );
}
