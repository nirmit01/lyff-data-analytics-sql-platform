import { redirect } from "next/navigation";
import { getSettings } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Landing } from "@/components/landing";

export const dynamic = "force-dynamic";

/**
 * Signed out, `/` is the public landing page. Signed in, it goes straight to
 * today's session: the dashboard that sat here repeated what Progress already
 * shows and put a click between you and the work.
 */
export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) return <Landing />;

  // Accounts that predate the welcome step are asked their topics once.
  const settings = await getSettings(user.id);
  redirect(settings.onboardedAt ? "/today" : "/welcome");
}
