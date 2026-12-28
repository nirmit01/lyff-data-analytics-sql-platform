"use client";

import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { CONTACT_KINDS, gmailHref, mailtoHref, TEAM_EMAIL, type ContactKind } from "@/lib/contact";
import { Button, Segmented, toast } from "./ui";

/** Writes the email; the visitor's own mail app sends it. */
export function ContactForm() {
  const [kind, setKind] = useState<ContactKind>("question");
  const [message, setMessage] = useState("");
  const ask = CONTACT_KINDS.find((k) => k.value === kind)!.ask;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(TEAM_EMAIL);
      toast("Address copied");
    } catch {
      toast("Could not copy", { description: TEAM_EMAIL, variant: "error" });
    }
  }

  return (
    <div className="space-y-4">
      <Segmented
        label="What is it about?"
        options={CONTACT_KINDS.map(({ value, label }) => ({ value, label }))}
        value={kind}
        onChange={setKind}
      />
      <div>
        <label htmlFor="contact-message" className="text-sm font-medium">
          {ask}
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          maxLength={1500}
          className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href={mailtoHref(kind, message)}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Mail className="size-4" />
          Open in email app
        </a>
        <a
          href={gmailHref(kind, message)}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-accent"
        >
          Open in Gmail
        </a>
      </div>
      <p className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
        Your message opens as a draft, ready to send. Or write to
        <a href={`mailto:${TEAM_EMAIL}`} className="break-all font-medium text-primary hover:underline">
          {TEAM_EMAIL}
        </a>
        <Button variant="ghost" size="icon" className="size-8" onClick={copyAddress} aria-label="Copy the email address" title="Copy the email address">
          <Copy className="size-3.5" />
        </Button>
      </p>
    </div>
  );
}
