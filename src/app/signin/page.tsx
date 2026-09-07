import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-shell";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; next?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");
  const { reset, next } = await searchParams;
  return (
    <AuthPage>
      <AuthForm
        mode="signin"
        notice={reset ? "Password updated. Sign in with your new password." : undefined}
        next={next}
      />
    </AuthPage>
  );
}
