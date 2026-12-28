import { prisma, getSettings } from "@/lib/db";
import { SettingsForm } from "@/components/settings-form";
import { PageHeader } from "@/components/ui";
import { CATEGORY_ORDER, TRACK_CATEGORIES, type Track } from "@/data/types";
import { requireUserPage } from "@/lib/auth";
import { trackSettings } from "@/lib/plan-service";
import { CURRENT_QUESTIONS } from "@/lib/retired";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUserPage("/settings");
  const settings = await getSettings(user.id);
  const track = (settings.activeTrack || "Data Analyst") as Track;
  const [config, companies, grouped] = await Promise.all([
    // What the planner reads for this track. The account-level fields belong to
    // whichever track was saved last.
    trackSettings(user.id, track),
    prisma.company.findMany({ select: { slug: true, name: true }, orderBy: { name: "asc" } }),
    prisma.question.groupBy({ by: ["category"], where: CURRENT_QUESTIONS, _count: { category: true } }),
  ]);

  const stocked = new Set(grouped.map((g) => g.category));
  const topics: string[] = (track === "Custom" ? CATEGORY_ORDER : TRACK_CATEGORIES[track]).filter(
    (c) => stocked.has(c),
  );
  const focus = topics.filter((t) => config.focusCategories.includes(t));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader title="Settings">Signed in as {user.email}</PageHeader>
      <SettingsForm
        key={track}
        saved={{
          dailyMinutes: config.dailyMinutes,
          difficultyMode: settings.difficultyMode,
          targetCompanies: JSON.parse(settings.targetCompanies || "[]"),
          focusCategories: focus.length === 0 && track !== "Custom" ? topics : focus,
        }}
        targetRole={settings.targetRole}
        companies={companies}
        topics={topics}
        categoryCounts={grouped.map((g) => ({ category: g.category, total: g._count.category }))}
        activeTrack={track}
      />
    </div>
  );
}
