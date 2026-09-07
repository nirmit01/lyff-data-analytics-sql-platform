import Link from "next/link";
import { requireUserPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { activeTrackFor, dateKey, trackSettings } from "@/lib/plan-service";
import { TRACKS, TRACK_BLURB, TRACK_CATEGORIES, type Track } from "@/data/types";
import { TrackChooser } from "@/components/track-chooser";

export const dynamic = "force-dynamic";

/**
 * "What are you preparing for?"
 *
 * The comparable platforms all present a flat question list and leave you to
 * work out which of them applies to your interview. Choosing the role first,
 * and being able to come back and change it without losing anything, is the
 * whole point of tracks — so it gets a page of its own rather than living only
 * in a dropdown.
 */
export default async function TracksPage() {
  const user = await requireUserPage("/tracks");
  const [active, byCategory, plans] = await Promise.all([
    activeTrackFor(user.id),
    prisma.question.groupBy({ by: ["category"], _count: { category: true } }),
    prisma.dailyPlan.findMany({
      where: { userId: user.id, date: dateKey() },
      include: { tasks: { select: { status: true } } },
    }),
  ]);

  const counts = new Map(byCategory.map((c) => [c.category, c._count.category]));
  const planByTrack = new Map(plans.map((p) => [p.track, p]));

  const cards = await Promise.all(
    TRACKS.map(async (track) => {
      const config = await trackSettings(user.id, track);
      const categories =
        track === "Custom" ? config.focusCategories : TRACK_CATEGORIES[track];
      const plan = planByTrack.get(track);
      return {
        track,
        blurb: TRACK_BLURB[track],
        categories,
        questionCount: categories.reduce((s, c) => s + (counts.get(c) ?? 0), 0),
        dailyMinutes: config.dailyMinutes,
        todayDone: plan ? plan.tasks.filter((t) => t.status === "done").length : null,
        todayTotal: plan ? plan.tasks.length : null,
      };
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="stat-label">Tracks</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          What are you preparing for?
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Each track keeps its own daily plan, progress and time budget, so switching between them
          loses nothing — come back and change this whenever your target changes.
        </p>
      </div>

      <TrackChooser active={active} cards={cards} />

      <p className="text-xs text-muted-foreground">
        Topics overlap between tracks on purpose — SQL and statistics are asked in nearly all of
        them — so progress you make in one counts wherever that topic appears.{" "}
        <Link href="/settings" className="text-primary hover:underline">
          Fine-tune topics and time in Settings →
        </Link>
      </p>
    </div>
  );
}
