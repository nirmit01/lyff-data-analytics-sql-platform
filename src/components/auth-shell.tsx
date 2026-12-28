import Link from "next/link";
import { Check, Flame } from "lucide-react";
import { TRACK_BLURB, type Track } from "@/data/types";
import { TrackIcon } from "./track-icon";

const POINTS = [
  { title: "One set a day", body: "Sized to the time you have, so you can finish it." },
  { title: "Answers checked", body: "With a full explanation after every question." },
  { title: "No repeats", body: "Solve a question and a new one takes its place." },
  { title: "Weak topics first", body: "Tomorrow's set depends on how today went." },
];

/**
 * The frame around sign in, sign up and password reset.
 *
 * Each of those pages renders it itself rather than the root layout doing it,
 * because the landing page is also signed out and a different shape entirely.
 */
export function AuthPage({ track, children }: { track?: Track; children: React.ReactNode }) {
  return (
    <div data-track={track} className="flex min-h-screen w-full flex-col lg:flex-row">
      <Link
        href="/"
        className="flex items-center gap-2 px-4 py-4 text-sm font-semibold tracking-tight lg:hidden"
      >
        <Flame className="size-5 text-medium" />
        LYFF
      </Link>

      <aside className="hidden border-r border-border bg-card lg:flex lg:w-[46%] lg:flex-col lg:p-12">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Flame className="size-5 text-medium" />
          LYFF
        </Link>

        <div className="my-auto max-w-md py-10">
          {track ? (
            <>
              <TrackIcon track={track} className="size-14 [&>svg]:size-7" />
              <p className="mt-5 font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] tracking-tight">
                {track === "Custom" ? "Your own track" : track}
              </p>
              <p className="mt-3 text-muted-foreground">{TRACK_BLURB[track]}</p>
            </>
          ) : (
            <p className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] tracking-tight">
              Know exactly what to practise today.
            </p>
          )}

          <ul className="mt-9 space-y-5">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-3" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{p.title}</span>
                  <span className="block text-sm text-muted-foreground">{p.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">Late Your Fate Forward</p>
      </aside>

      <main className="flex flex-1 justify-center px-4 pb-12 pt-4 lg:items-center lg:py-12">
        {children}
      </main>
    </div>
  );
}
