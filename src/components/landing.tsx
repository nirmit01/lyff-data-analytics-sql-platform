import Link from "next/link";
import { ArrowRight, Check, Flame } from "lucide-react";
import { prisma } from "@/lib/db";
import { TRACK_BLURB, TRACK_CATEGORIES, TRACKS } from "@/data/types";
import { cn } from "@/lib/utils";
import { LandingHero } from "./landing-hero";
import { TrackIcon } from "./track-icon";
import { LinkButton } from "./ui";
import { CURRENT_QUESTIONS } from "@/lib/retired";

/**
 * The signed-out front page.
 *
 * Choosing what you are preparing for is the first thing on it, and the thing
 * beside it is a question you can answer, because being checked is easier to
 * show than to describe.
 */
export async function Landing() {
  const byCategory = await prisma.question.groupBy({
    by: ["category"],
    where: CURRENT_QUESTIONS,
    _count: { category: true },
  });
  const counts = new Map(byCategory.map((c) => [c.category, c._count.category]));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="flex items-center gap-2">
            <Flame className="size-5 text-medium" />
            <span className="text-sm font-semibold tracking-tight">LYFF</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Late Your Fate Forward
            </span>
          </span>
          <span className="flex items-center gap-1">
            <LinkButton variant="ghost" href="/signin">
              Sign in
            </LinkButton>
            <LinkButton href="/signup">Get started</LinkButton>
          </span>
        </div>
      </header>

      <main>
        <LandingHero questions={byCategory.reduce((n, c) => n + c._count.category, 0)} />

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <h2 className="text-3xl font-semibold tracking-tight">What makes LYFF different</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Point
              title="It fits the time you have"
              body="Say 90 minutes or three hours. The day's set is built to finish inside it."
            >
              <SessionStrip />
            </Point>
            <Point
              title="Solved questions make room for new ones"
              body="Get one right and it leaves your daily set. Miss one and it comes back until you have it."
            >
              <Rotation />
            </Point>
            <Point
              title="Your answers get checked"
              body="Queries run on a real database and numbers are marked for you. Open questions come with a full answer to compare against."
            >
              <Checked />
            </Point>
            <Point
              title="Weak topics come first"
              body="Every answer updates how well you know a topic, and that decides what tomorrow brings."
            >
              <Weakest />
            </Point>
          </div>
        </section>

        <section className="border-t border-border bg-card/40">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <h2 className="text-3xl font-semibold tracking-tight">Five tracks, one account</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Each has its own daily set. Switch whenever you like; nothing is lost.
            </p>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {TRACKS.map((t) => {
                const total = TRACK_CATEGORIES[t].reduce((n, c) => n + (counts.get(c) ?? 0), 0);
                return (
                  <Link
                    key={t}
                    href={`/signup?track=${encodeURIComponent(t)}`}
                    data-track={t}
                    className="group flex items-center gap-4 py-4"
                  >
                    <TrackIcon track={t} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold group-hover:text-primary">{t}</span>
                      <span className="block text-sm text-muted-foreground">{TRACK_BLURB[t]}</span>
                    </span>
                    {total > 0 && (
                      <span className="hidden shrink-0 text-sm tabular-nums text-muted-foreground sm:block">
                        {Math.floor(total / 50) * 50}+ questions
                      </span>
                    )}
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                );
              })}
            </div>
            <LinkButton size="lg" href="/signup" className="mt-8">
              Create your free account
            </LinkButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <span>LYFF, Late Your Fate Forward</span>
          <span>Questions are restated in our own words, with their sources.</span>
        </div>
      </footer>
    </div>
  );
}

function Point({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface flex flex-col p-6">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {/* A picture of the feature, not content of its own. */}
      <div className="mt-6 flex flex-1 flex-col justify-end" aria-hidden>
        {children}
      </div>
    </div>
  );
}

function SessionStrip() {
  const parts = [
    { minutes: 10, done: true },
    { minutes: 20, done: true },
    { minutes: 15, done: false },
    { minutes: 25, done: false },
    { minutes: 20, done: false },
  ];
  return (
    <>
      <div className="flex gap-1">
        {parts.map((p, i) => (
          <span
            key={i}
            style={{ flexGrow: p.minutes }}
            className={cn("h-2 basis-0 rounded-full", p.done ? "bg-easy" : "bg-muted-foreground/25")}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground">
        <span>2 of 5 done</span>
        <span>60 of 90 min left</span>
      </div>
    </>
  );
}

function Rotation() {
  return (
    <div className="space-y-1.5 text-sm">
      <p className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-muted-foreground">
        <Check className="size-4 text-easy" />
        <span className="flex-1 line-through">Median salary by department</span>
        <span className="text-xs">solved</span>
      </p>
      <p className="flex items-center gap-2 rounded-md border border-primary/40 bg-primary/5 px-3 py-2">
        <ArrowRight className="size-4 text-primary" />
        <span className="flex-1">Second-highest order per customer</span>
        <span className="text-xs text-muted-foreground">new tomorrow</span>
      </p>
    </div>
  );
}

function Checked() {
  const rows = [
    ["Books", "412"],
    ["Games", "388"],
  ];
  return (
    <div className="overflow-hidden rounded-md border border-border text-sm">
      <div className="flex items-center gap-2 bg-easy/10 px-3 py-2 font-medium text-easy">
        <Check className="size-4" />
        Correct. Your rows match.
      </div>
      {rows.map(([name, n]) => (
        <div key={name} className="flex justify-between border-t border-border px-3 py-1.5 font-mono text-xs">
          <span>{name}</span>
          <span className="tabular-nums">{n}</span>
        </div>
      ))}
    </div>
  );
}

function Weakest() {
  const topics = [
    { name: "Hypothesis testing", pct: 22 },
    { name: "Joins", pct: 58 },
    { name: "Pivot tables", pct: 86 },
  ];
  return (
    <div className="space-y-2.5 text-sm">
      {topics.map((t, i) => (
        <div key={t.name} className="flex items-center gap-3">
          <span className={cn("w-36 shrink-0", i > 0 && "text-muted-foreground")}>{t.name}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${t.pct}%` }} />
          </span>
          <span className="w-10 text-right text-xs text-muted-foreground">{i === 0 ? "next" : ""}</span>
        </div>
      ))}
    </div>
  );
}
