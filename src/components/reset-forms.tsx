"use client";

import Link from "next/link";
import { useActionState } from "react";
import { completeResetAction, requestResetAction, type AuthState } from "@/app/auth-actions";
import { AuthCard, Field, Notice, Submit } from "./auth-fields";

/**
 * Shown only on a local build with no mail provider configured — the server
 * decides, and never sends this in production. Without it the form claims an
 * email is "on its way" when nothing was sent, which is impossible to debug.
 */
function DevLink({ href }: { href: string }) {
  return (
    <div className="rounded-md border border-medium/40 bg-medium/10 p-3 text-sm">
      <p className="font-medium text-medium">No email provider configured</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Nothing was emailed. Set <code className="font-mono">RESEND_API_KEY</code> to send for real.
        Meanwhile, open the link directly:
      </p>
      <Link href={href} className="mt-2 block break-all text-xs text-primary hover:underline">
        {href}
      </Link>
    </div>
  );
}

function Message({ state }: { state: AuthState }) {
  if (state?.error) return <Notice tone="error">{state.error}</Notice>;
  if (state?.notice) return <Notice tone="ok">{state.notice}</Notice>;
  return null;
}

export function ForgotForm() {
  const [state, action] = useActionState<AuthState, FormData>(requestResetAction, undefined);

  return (
    <AuthCard
      title="Reset your password"
      blurb="Enter your email and we will send you a link to choose a new one."
      footer={
        <Link href="/signin" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form action={action} className="mt-7 space-y-5">
        <Field label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" />
        <Message state={state} />
        {state?.devLink && <DevLink href={state.devLink} />}
        <Submit label="Send reset link" />
      </form>
    </AuthCard>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState<AuthState, FormData>(completeResetAction, undefined);

  return (
    <AuthCard
      title="Choose a new password"
      blurb="This link works once. Saving signs out every other device."
    >
      <form action={action} className="mt-7 space-y-5">
        <input type="hidden" name="token" value={token} />
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
        />
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" />
        <Message state={state} />
        <Submit label="Set new password" />
      </form>
    </AuthCard>
  );
}
