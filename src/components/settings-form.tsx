"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Search } from "lucide-react";
import { regeneratePlanAction, resetProgressAction, saveSettingsAction } from "@/app/actions";
import { cn } from "@/lib/utils";
import { TopicPicker, type CategoryCount } from "./topic-picker";
import { TrackIcon } from "./track-icon";
import { Button, Segmented, toast } from "./ui";

const MINUTES = [90, 120, 150, 180].map((m) => ({ value: m, label: `${m} min` }));
const MODES = [
  { value: "easy-first", label: "Easy first", hint: "Builds confidence and covers more ground." },
  { value: "balanced", label: "Balanced", hint: "Aims just above your level in each topic." },
  { value: "interview-hard", label: "Interview hard", hint: "Mostly medium and hard questions." },
];

type Values = {
  dailyMinutes: number;
  difficultyMode: string;
  targetCompanies: string[];
  focusCategories: string[];
};

export function SettingsForm({
  saved,
  targetRole,
  companies,
  topics,
  categoryCounts,
  activeTrack,
}: {
  saved: Values;
  targetRole: string;
  companies: { slug: string; name: string }[];
  topics: string[];
  categoryCounts: CategoryCount[];
  /** Topics and time are saved against this track; the rest applies to all. */
  activeTrack: string;
}) {
  const router = useRouter();
  const [baseline, setBaseline] = useState(saved);
  const [v, setV] = useState(saved);
  const [error, setError] = useState<string | null>(null);
  const [offerRebuild, setOfferRebuild] = useState(false);
  const [pending, start] = useTransition();

  const dirty = JSON.stringify(v) !== JSON.stringify(baseline);
  const set = (patch: Partial<Values>) => setV((old) => ({ ...old, ...patch }));

  function save() {
    setError(null);
    start(async () => {
      const everything = activeTrack !== "Custom" && v.focusCategories.length === topics.length;
      const r = await saveSettingsAction({
        ...v,
        targetRole,
        // Stored empty, so topics added to the track later are included too.
        focusCategories: everything ? [] : v.focusCategories,
      });
      if (!r.ok) return setError(r.error);
      setBaseline(v);
      setOfferRebuild(true);
      router.refresh();
    });
  }

  function rebuild() {
    start(async () => {
      const r = await regeneratePlanAction();
      if (!r.ok) return setError(r.error);
      setOfferRebuild(false);
      toast("Today's questions updated", { variant: "success" });
    });
  }

  return (
    <div className="divide-y divide-border">
      <Row title="Track" hint="What your daily set is built for.">
        <div className="flex items-center gap-3">
          <TrackIcon track={activeTrack} />
          <span className="font-medium">{activeTrack}</span>
          <Link href="/tracks" className="text-sm text-primary hover:underline">
            Change
          </Link>
        </div>
      </Row>

      <Row title="Topics" hint={`Only these appear in your ${activeTrack} daily set.`}>
        <TopicPicker
          topics={topics}
          selected={v.focusCategories}
          onChange={(focusCategories) => set({ focusCategories })}
          counts={categoryCounts}
          presets={activeTrack === "Custom"}
        />
      </Row>

      <Row title="Time a day" hint="The most a day's set will take. It never goes over.">
        <Segmented
          label="Time a day"
          options={MINUTES}
          value={v.dailyMinutes}
          onChange={(dailyMinutes) => set({ dailyMinutes })}
        />
      </Row>

      <Row title="Difficulty">
        <div className="space-y-2" role="group" aria-label="Difficulty">
          {MODES.map((m) => {
            const on = v.difficultyMode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                aria-pressed={on}
                onClick={() => set({ difficultyMode: m.value })}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors",
                  on ? "border-primary bg-primary/10" : "border-border hover:border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "size-4 shrink-0 rounded-full border",
                    on ? "border-[5px] border-primary" : "border-muted-foreground/50",
                  )}
                />
                <span>
                  <span className="block text-sm font-medium">{m.label}</span>
                  <span className="block text-sm text-muted-foreground">{m.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Row>

      <Row title="Companies" hint="Questions linked to these come up a little sooner. Optional.">
        <CompanyPicker
          companies={companies}
          selected={v.targetCompanies}
          onChange={(targetCompanies) => set({ targetCompanies })}
        />
      </Row>

      <Row title="Start over" hint="Your account and settings stay.">
        <Reset />
      </Row>

      {(dirty || offerRebuild || error) && (
        <div className="sticky bottom-20 z-30 !border-0 lg:bottom-4">
          <div
            role="status"
            className="surface flex animate-fade-in flex-wrap items-center justify-between gap-3 px-4 py-3 shadow-xl"
          >
            <span className={cn("text-sm", error && "text-hard")}>
              {error ?? (dirty ? "You have unsaved changes." : "Saved. Used from tomorrow's set on.")}
            </span>
            <span className="flex gap-2">
              {dirty ? (
                <>
                  <Button variant="ghost" size="sm" disabled={pending} onClick={() => setV(baseline)}>
                    Discard
                  </Button>
                  <Button
                    size="sm"
                    disabled={pending || v.focusCategories.length === 0}
                    onClick={save}
                  >
                    {pending ? "Saving…" : "Save"}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => {
                      setOfferRebuild(false);
                      setError(null);
                    }}
                  >
                    Done
                  </Button>
                  <Button size="sm" disabled={pending} onClick={rebuild}>
                    {pending ? "Updating…" : "Use for today too"}
                  </Button>
                </>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 py-7 first:pt-0 md:grid-cols-[13rem_1fr]">
      <div>
        <h2 className="font-semibold tracking-tight">{title}</h2>
        {hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Chosen companies, plus a search. The full list is far too long to lay out. */
function CompanyPicker({
  companies,
  selected,
  onChange,
}: {
  companies: { slug: string; name: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = needle
    ? companies.filter((c) => c.name.toLowerCase().includes(needle)).slice(0, 12)
    : companies.filter((c) => selected.includes(c.slug));

  return (
    <div className="space-y-3">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${companies.length} companies`}
          aria-label="Search companies"
          className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {shown.map((c) => {
          const on = selected.includes(c.slug);
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={on}
              onClick={() =>
                onChange(on ? selected.filter((s) => s !== c.slug) : [...selected, c.slug])
              }
              className={cn(
                "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors",
                on ? "border-primary bg-primary/10 font-medium" : "border-border hover:border-primary/50",
              )}
            >
              {on && <Check className="size-3.5 text-primary" />}
              {c.name}
            </button>
          );
        })}
        {shown.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {needle ? "No company by that name." : "None chosen."}
          </p>
        )}
      </div>
    </div>
  );
}

function Reset() {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!asking) {
    return (
      <Button variant="outline" onClick={() => setAsking(true)}>
        Reset my progress…
      </Button>
    );
  }
  return (
    <div className="max-w-lg rounded-md border border-hard/40 bg-hard/5 p-4">
      <p className="text-sm">
        This deletes every answer you have recorded, your streak and today&rsquo;s set, in all
        tracks. It cannot be undone.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="destructive"
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await resetProgressAction();
              if (!r.ok) return setError(r.error);
              setAsking(false);
              toast("Progress reset");
              router.refresh();
            })
          }
        >
          {pending ? "Deleting…" : "Delete my progress"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setAsking(false)}>
          Keep it
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-hard">{error}</p>}
    </div>
  );
}
