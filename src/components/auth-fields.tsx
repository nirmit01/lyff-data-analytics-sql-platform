"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui";

/** Pieces shared by every signed-out form. */

export function AuthCard({
  title,
  blurb,
  children,
  footer,
}: {
  title: string;
  blurb: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-sm">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{blurb}</p>
      {children}
      {footer && <p className="mt-6 text-sm text-muted-foreground">{footer}</p>}
    </div>
  );
}

export function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Just a moment…" : label}
    </Button>
  );
}

export function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  required = true,
  hint,
  aside,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
  /** Sits opposite the label, e.g. a "Forgot?" link. */
  aside?: React.ReactNode;
}) {
  const [reveal, setReveal] = useState(false);
  // Controlled because React clears an uncontrolled form once its action
  // returns, so one mistyped password also wiped the email address.
  const [value, setValue] = useState("");
  const isPassword = type === "password";

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={`field-${name}`} className="text-sm font-medium">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={`field-${name}`}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          type={isPassword && reveal ? "text" : type}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-describedby={hint ? `hint-${name}` : undefined}
          className={cn(
            // 16px on phones: anything smaller makes iOS zoom the page on focus.
            "h-11 w-full rounded-md border border-input bg-card px-3 text-base outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm",
            isPassword && "pr-11",
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label={reveal ? "Hide password" : "Show password"}
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`hint-${name}`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Notice({ tone, children }: { tone: "error" | "ok"; children: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-3 py-2 text-sm",
        tone === "error"
          ? "border-hard/40 bg-hard/10 text-hard"
          : "border-easy/40 bg-easy/10 text-easy",
      )}
    >
      {children}
    </p>
  );
}
