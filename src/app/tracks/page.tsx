import Link from "next/link";
import { requireUserPage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dateKey, userZone } from "@/lib/clock";
import { activeTrackFor, trackSettings } from "@/lib/plan-service";
import { TRACKS, TRACK_BLURB, TRACK_CATEGORIES } from "@/data/types";
import { TrackChooser } from "@/components/track-chooser";
import { PageHeader } from "@/components/ui";
import { CURRENT_QUESTIONS } from "@/lib/retired";

export const dynamic = "force-dynamic";

/** Choose what you are preparing for, and come back to change it. */
export default async function TracksPage() {
  const user = await requireUserPage("/tracks");
  const [active, byCategory, plans] = await Promise.all([
    activeTrackFor(user.id),
    prisma.question.groupBy({ by: ["category"], where: CURRENT_QUESTIONS, _count: { category: true } }),
    prisma.dailyPlan.findMany({
      where: { userId: user.id, date: dateKey(new Date(), await userZone()) },
      include: { tasks: { select: { status: true } } },
    }),
  ]);
  const counts = new Map(byCategory.map((c) => [c.category, c._count.category]));

  const cards = await Promise.all(
    TRACKS.map(async (track) => {
      const config = await trackSettings(user.id, track);
      const chosen = config.focusCategories;
      const own: string[] = TRACK_CATEGORIES[track];
      const topics =
        track === "Custom" ? chosen : own.filter((c) => chosen.length === 0 || chosen.includes(c));
      const tasks = plans.find((p) => p.track === track)?.tasks ?? [];
      return {
        track,
        blurb: TRACK_BLURB[track],
        topics,
        questionCount: topics.reduce((s, c) => s + (counts.get(c) ?? 0), 0),
        dailyMinutes: config.dailyMinutes,
        todayDone: tasks.filter((t) => t.status === "done").length,
        todayTotal: tasks.length,
      };
    }),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="What are you preparing for?">
        Each track has its own daily set. A question you solve in one counts in all of them.{" "}
        <Link href="/settings" className="text-primary hover:underline">
          Adjust topics and time
        </Link>
      </PageHeader>
      <TrackChooser active={active} cards={cards} />
    </div>
  );
}
