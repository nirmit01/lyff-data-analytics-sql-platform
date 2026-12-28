import type { Metadata } from "next";
import { PublicHeader } from "@/components/public-header";
import { ContactTeam, SupportDeveloper } from "@/components/support-contact";
import { PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Support and contact · LYFF" };
export const dynamic = "force-dynamic";

/** Open to everyone, so it brings its own frame when there is no sidebar. */
export default async function SupportPage() {
  const user = await getCurrentUser();
  const page = (
    <div className="space-y-6">
      <PageHeader title="Support and contact">Give what you wish, or tell us what you think.</PageHeader>
      <SupportDeveloper />
      <ContactTeam />
    </div>
  );
  if (user) return page;

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{page}</main>
    </div>
  );
}
