import Link from "next/link";
import { Flame } from "lucide-react";
import { getOrCreateTodayPlan } from "@/lib/plan-service";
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
  const cards = toTaskCards(plan);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <Link href="/tracks" className="hover:text-foreground hover:underline">
              {plan.track} · change
            </Link>
            {streak.current > 0 && (
              <span className="flex items-center gap-1 text-medium">
                <Flame className="size-3.5" />
                {streak.current}-day streak
              </span>
            )}
          </p>
        </div>
        <RegenerateButton />
      </div>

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
