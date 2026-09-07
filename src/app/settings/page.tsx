import { prisma, getSettings } from "@/lib/db";
import { SettingsForm } from "@/components/settings-form";
import { requireUserPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUserPage("/settings");
  const [settings, companies, grouped] = await Promise.all([
    getSettings(user.id),
    prisma.company.findMany({ orderBy: [{ bucket: "asc" }, { name: "asc" }] }),
    prisma.question.groupBy({ by: ["category"], _count: { category: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <div className="stat-label">Configuration</div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Settings</h1>
      </div>

      <SettingsForm
        initial={{
          dailyMinutes: settings.dailyMinutes,
          difficultyMode: settings.difficultyMode,
          targetRole: settings.targetRole,
          targetCompanies: JSON.parse(settings.targetCompanies || "[]"),
          focusCategories: JSON.parse(settings.focusCategories || "[]"),
        }}
        companies={companies.map((c) => ({ slug: c.slug, name: c.name, bucket: c.bucket }))}
        categoryCounts={grouped.map((g) => ({ category: g.category, total: g._count.category }))}
        activeTrack={settings.activeTrack || "Data Analyst"}
      />
    </div>
  );
}
