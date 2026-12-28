import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-shell";
import { TRACKS, type Track } from "@/data/types";

export const dynamic = "force-dynamic";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");
  const { track } = await searchParams;
  // Only a real track name survives; anything else is ignored rather than
  // written to the account.
  const chosen = TRACKS.includes(track as Track) ? (track as Track) : undefined;

  return (
    <AuthPage track={chosen}>
      <AuthForm mode="signup" track={chosen} />
    </AuthPage>
  );
}
