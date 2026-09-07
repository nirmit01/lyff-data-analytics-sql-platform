import { redirect } from "next/navigation";
import { requireUserPage } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";
import { OnboardingForm } from "@/components/onboarding-form";
import { type Track } from "@/data/types";

export const dynamic = "force-dynamic";

/**
 * The one-time welcome step, shown after signing up.
 *
 * It exists because the dashboard is built entirely around a plan, and landing
 * on a plan somebody never asked for — Day 1 of a curriculum they may not want
 * — is a worse first impression than a single question about what to include.
 */
export default async function WelcomePage() {
  const user = await requireUserPage("/welcome");
  const settings = await getSettings(user.id);

  // Already answered: nothing to ask twice.
  if (settings.onboardedAt) redirect("/");

  const grouped = await prisma.question.groupBy({ by: ["category"], _count: { category: true } });
  const counts = grouped.map((g) => ({ category: g.category, total: g._count.category }));
  const track = (settings.activeTrack || "Data Analyst") as Track;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="stat-label">Welcome</div>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">
        What are you preparing for?
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Pick one to begin. Everything after this is set up for you, and each track keeps its own
        daily plan.
      </p>

      <div className="mt-8">
        <OnboardingForm counts={counts} track={track} />
      </div>
    </div>
  );
}
