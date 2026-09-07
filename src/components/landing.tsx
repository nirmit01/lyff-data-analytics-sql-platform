import Link from "next/link";
import {
  Flame,
  BarChart3,
  Brain,
  Lightbulb,
  ClipboardList,
  SlidersHorizontal,
  Timer,
  CheckCircle2,
  LineChart,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { TRACK_CATEGORIES, TRACKS, type Track } from "@/data/types";
import { cn } from "@/lib/utils";
import { roughly } from "./auth-shell";
import { ProductPreview } from "./product-preview";

type TrackCard = {
  name: Track;
  tagline: string;
  highlights: string;
  icon: LucideIcon;
  /** Tailwind classes for the icon tile and the hover ring. */
  tile: string;
  ring: string;
};

const CARDS: TrackCard[] = [
  {
    name: "Data Analyst",
    tagline: "SQL, Excel, Power BI and Tableau, with the statistics behind the numbers.",
    highlights: "SQL · Excel · Power BI · Tableau · Statistics · Root cause",
    icon: BarChart3,
    tile: "text-sky-400 border-sky-500/25 bg-sky-500/10",
    ring: "hover:border-sky-500/50",
  },
  {
    name: "Data Science",
    tagline: "Machine learning and statistics, Python, and the algorithms round.",
    highlights: "ML · Probability · Statistics · Python · DSA · SQL",
    icon: Brain,
    tile: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
    ring: "hover:border-emerald-500/50",
  },
  {
    name: "Product Management",
    tagline: "Product sense, metrics and root cause, plus strategy, execution and AI-product judgment.",
    highlights: "Product sense · Metrics · Strategy · Execution · AI products · Estimation",
    icon: Lightbulb,
    tile: "text-amber-400 border-amber-500/25 bg-amber-500/10",
    ring: "hover:border-amber-500/50",
  },
  {
    name: "Business Analyst",
    tagline: "Requirements and stakeholders, process modelling, UAT — plus the SQL you are tested on.",
    highlights: "Requirements · Stakeholders · Process modelling · Agile · SQL · Excel",
    icon: ClipboardList,
    tile: "text-violet-400 border-violet-500/25 bg-violet-500/10",
    ring: "hover:border-violet-500/50",
  },
];

export async function Landing() {
  const [byCategory, conceptTotal] = await Promise.all([
    prisma.question.groupBy({ by: ["category"], _count: { category: true } }),
    prisma.deepDiveContent.count({ where: { contentType: "CONCEPT" } }),
  ]);

  const counts = new Map(byCategory.map((c) => [c.category, c._count.category]));
  const bankTotal = [...counts.values()].reduce((a, b) => a + b, 0);
  const countFor = (t: Track) =>
    TRACK_CATEGORIES[t].reduce((sum, c) => sum + (counts.get(c) ?? 0), 0);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Flame className="size-5 text-medium" />
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">LYFF</div>
              <div className="hidden text-[11px] text-muted-foreground sm:block">
                Late Your Fate Forward
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/signin"
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute -left-40 -top-48 size-[36rem] rounded-full bg-primary/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-40 top-10 size-[28rem] rounded-full bg-easy/10 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs text-muted-foreground">
            <Timer className="size-3.5" />
            One finishable session a day
          </span>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                Interview prep that plans your day for you.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
                For data analysts, data scientists, product managers and business analysts. Pick
                your track, say how long you have, and get one focused session a day built from
                what you are weakest at.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Choose your track
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/signin"
                  className="rounded-md border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
                >
                  Sign in
                </Link>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <ProductPreview />
            </div>
          </div>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-6 sm:grid-cols-4">
            <Stat value={roughly(bankTotal)} label="interview questions" />
            <Stat value={roughly(conceptTotal)} label="concepts to read" />
            <Stat value={String(TRACKS.length)} label="tracks, each with its own plan" />
            <Stat value={String(counts.size)} label="skills covered end to end" />
          </dl>
        </div>
      </section>

      {/* ----------------------------------------------------------- tracks */}
      <section id="tracks" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="text-2xl font-semibold tracking-tight">Choose your track to begin</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Each one keeps its own daily plan, its own progress and its own time budget — so you can
          switch between them without losing anything. Topics overlap on purpose: SQL and
          statistics are asked in nearly all of them.
        </p>

        <div className="mt-8 space-y-3">
          {CARDS.map((card) => (
            <TrackBar key={card.name} card={card} count={countFor(card.name)} />
          ))}

          {/* Custom track */}
          <Link
            href="/signup?track=Custom"
            className="surface group flex flex-col gap-4 border-dashed p-5 transition-colors hover:border-primary/50 sm:flex-row sm:items-center"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/60 text-muted-foreground">
              <SlidersHorizontal className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold tracking-tight">Build your own</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Pick topics from any track and set your own budget. The scheduler treats it exactly
                like the others.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
              Start custom
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------- how it works */}
      <section className="border-y border-border bg-card/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="text-2xl font-semibold tracking-tight">How a day works</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <Step
              n={1}
              icon={Timer}
              title="A day is planned, not browsed"
              body="Tell it how long you have. It fills that window with the highest-value questions for your track, ordered easy to hard, and refuses to overrun the budget."
            />
            <Step
              n={2}
              icon={CheckCircle2}
              title="Answers are actually checked"
              body="SQL runs against a real Postgres instance and is compared on result sets, so any correct query passes. Numeric answers are graded with tolerance."
            />
            <Step
              n={3}
              icon={LineChart}
              title="Weakness decides tomorrow"
              body="Every attempt moves a mastery score. Unsolved questions carry forward until you solve them; solved ones stop taking up a slot."
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-semibold tracking-tight">Know what to practise tomorrow.</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Free, and your first plan is built the moment you finish signing up.
        </p>
        <Link
          href="/signup"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Create your account
          <ArrowRight className="size-4" />
        </Link>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <span className="flex items-center gap-2">
            <Flame className="size-3.5 text-medium" />
            LYFF — Late Your Fate Forward
          </span>
          <span>Questions are restated in original wording and cite their sources.</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-3xl font-semibold tabular-nums">{value}</dt>
      <dd className="mt-0.5 text-xs leading-tight text-muted-foreground">{label}</dd>
    </div>
  );
}

/**
 * A track bar is the entry point, not a poster: clicking it starts sign-up with
 * that track already chosen, so the first plan you see is the one you asked for.
 */
function TrackBar({ card, count }: { card: TrackCard; count: number }) {
  const Icon = card.icon;
  return (
    <Link
      href={`/signup?track=${encodeURIComponent(card.name)}`}
      className={cn(
        "surface group flex flex-col gap-4 p-5 transition-colors sm:flex-row sm:items-center",
        card.ring,
      )}
    >
      <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-lg border", card.tile)}>
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold tracking-tight">{card.name}</h3>
          <span className="rounded-md border border-easy/30 bg-easy/10 px-2 py-0.5 text-[11px] font-medium text-easy">
            Daily plan ready
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{card.tagline}</p>
        <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground/70">
          {card.highlights}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-5">
        <div className="text-left sm:text-right">
          <div className="text-2xl font-semibold tabular-nums">{count}</div>
          <div className="text-[11px] text-muted-foreground">questions</div>
        </div>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-primary">
          Start
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  body,
}: {
  n: number;
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary/60">
          <Icon className="size-4 text-primary" />
        </span>
        <span className="stat-label">Step {n}</span>
      </div>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
