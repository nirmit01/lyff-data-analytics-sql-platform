import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { checkResetToken } from "@/lib/reset";
import { ResetForm } from "@/components/reset-forms";
import { AuthCard } from "@/components/auth-fields";
import { AuthPage } from "@/components/auth-shell";
import { LinkButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");

  const { token } = await searchParams;
  const check = await checkResetToken(token ?? "");

  // Validate before rendering the form, so a dead link says so immediately
  // rather than after the user has typed a new password twice.
  if (!check.valid) {
    return (
      <AuthPage>
        <AuthCard title="This link has stopped working" blurb={check.reason}>
          <LinkButton href="/forgot" size="lg" className="mt-7 w-full">
            Send me a new link
          </LinkButton>
        </AuthCard>
      </AuthPage>
    );
  }

  return (
    <AuthPage>
      <ResetForm token={token!} />
    </AuthPage>
  );
}
