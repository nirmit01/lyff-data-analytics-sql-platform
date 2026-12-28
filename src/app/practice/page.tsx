import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireUserPage } from "@/lib/auth";
import { activeTrackFor, trackSettings } from "@/lib/plan-service";
import { categoryProgress, type CategoryProgress } from "@/lib/stats";
import { TRACK_CATEGORIES, type Track } from "@/data/types";
import { Meter } from "@/components/ui";
import { categorySlug } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Extra practice, outside the daily session: the topics your track is tested
 * on first, everything else after.
 */
export default async function PracticePage() {
  const user = await requireUserPage("/practice");
  const track = await activeTrackFor(user.id);
  const [all, config] = await Promise.all([categoryProgress(user.id), trackSettings(user.id, track)]);

  const mine: string[] =
    track === "Custom" ? config.focusCategories : (TRACK_CATEGORIES[track as Track] ?? []);
  const inTrack = all.filter((c) => mine.includes(c.category) && c.total > 0);
  const others = all.filter((c) => !mine.includes(c.category) && c.total > 0);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Practice</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Pick a topic and work through as much as you like. It all counts toward your progress.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          For {track} ·{" "}
          <Link href="/tracks" className="hover:text-foreground hover:underline">
            change
          </Link>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {inTrack.map((c) => (
            <TopicCard key={c.category} c={c} />
          ))}
        </div>
      </section>

      {others.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">Other topics</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((c) => (
              <TopicCard key={c.category} c={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function TopicCard({ c }: { c: CategoryProgress }) {
  return (
    <Link
      href={`/bank/${categorySlug(c.category)}`}
      className="surface group p-4 transition-colors hover:border-primary/60"
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">{c.category}</span>
        <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <Meter value={(c.solved / Math.max(1, c.total)) * 100} className="mt-3 h-1.5" />
      <p className="mt-2 text-xs tabular-nums text-muted-foreground">
        {c.solved} of {c.total} solved
      </p>
    </Link>
  );
}
