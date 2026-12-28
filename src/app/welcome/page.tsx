import { redirect } from "next/navigation";
import { requireUserPage } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";
import { OnboardingForm } from "@/components/onboarding-form";
import { TRACKS, type Track } from "@/data/types";
import { CURRENT_QUESTIONS } from "@/lib/retired";

export const dynamic = "force-dynamic";

/**
 * The one-time welcome step, shown after signing up.
 *
 * It exists because everything after it is built around a daily set, and
 * landing on one nobody asked for is a worse first impression than a single
 * question about what to include.
 */
export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const user = await requireUserPage("/welcome");
  const settings = await getSettings(user.id);

  // Already answered: nothing to ask twice.
  if (settings.onboardedAt) redirect("/");

  const [{ track }, grouped] = await Promise.all([
    searchParams,
    prisma.question.groupBy({ by: ["category"], where: CURRENT_QUESTIONS, _count: { category: true } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl lg:pt-6">
      <OnboardingForm
        counts={grouped.map((g) => ({ category: g.category, total: g._count.category }))}
        chosen={TRACKS.find((t) => t === track) as Track | undefined}
      />
    </div>
  );
}
