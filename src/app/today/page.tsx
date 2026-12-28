import Link from "next/link";
import { Flame } from "lucide-react";
import { getOrCreateTodayPlan, previousQuestionIds } from "@/lib/plan-service";
import { toTaskCards } from "@/lib/serialize";
import { currentStreak } from "@/lib/stats";
import { SessionView } from "@/components/session-view";
import { RegenerateButton } from "@/components/regenerate-button";
import { EmptyState } from "@/components/ui";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const user = await requireUserPage("/today");
  const [plan, streak] = await Promise.all([getOrCreateTodayPlan(user.id), currentStreak(user.id)]);
  const cards = toTaskCards(plan, await previousQuestionIds(user.id, plan));
  const finished = cards.filter((c) => c.status === "done").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <Link href="/tracks" className="underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current">
              {plan.track}
            </Link>
            <span aria-hidden>·</span>
            <Link href="/settings" className="underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current">
              {plan.targetMinutes} min a day
            </Link>
            {streak.current > 0 && (
              <span className="flex items-center gap-1 text-medium">
                <Flame className="size-3.5" />
                {streak.current}-day streak
              </span>
            )}
          </p>
        </div>
        {cards.length > 0 && finished < cards.length && <RegenerateButton finished={finished} />}
      </div>

      {streak.lastActive === null && cards.length > 0 && <HowItWorks />}

      {cards.length === 0 ? (
        <EmptyState
          title="No questions for today"
          body="Your chosen topics have nothing left to schedule. Add a topic in Settings."
        />
      ) : (
        <SessionView tasks={cards} />
      )}
    </div>
  );
}

/** Shown until the first answer is saved, then never again. */
function HowItWorks() {
  const steps = [
    ["Answer", "Write what you would say in the interview. Rough is fine."],
    ["Compare", "Open the answer and see what you missed."],
    ["Say how it went", "Solved questions never come back. The others return until you have them."],
  ];
  return (
    <section aria-label="How it works" className="rounded-lg bg-primary/5 p-5">
      <h2 className="font-semibold tracking-tight">Your first set is ready</h2>
      <ol className="mt-3 grid gap-4 sm:grid-cols-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="flex gap-3 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {i + 1}
            </span>
            <span>
              <span className="font-medium">{title}</span>
              <span className="mt-0.5 block text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-muted-foreground">You get a new set every day at midnight.</p>
    </section>
  );
}
