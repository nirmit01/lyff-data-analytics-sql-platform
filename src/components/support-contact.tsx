import Image from "next/image";
import { Download, Heart, MessageCircle } from "lucide-react";
import { ContactForm } from "./contact-form";

/** The donation card. Highlighted on purpose: it is the one ask we make. */
export function SupportDeveloper() {
  return (
    <section
      id="support"
      aria-labelledby="support-title"
      className="scroll-mt-20 overflow-hidden rounded-lg border-2 border-support/60 bg-support/10"
    >
      <div className="grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
        <div>
          <span className="flex size-11 items-center justify-center rounded-lg bg-support/20 text-support">
            <Heart className="size-5 fill-current" />
          </span>
          <h2 id="support-title" className="mt-4 text-3xl font-semibold tracking-tight">
            Support the developer
          </h2>
          <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
            LYFF is free to use. If it has helped you prepare, you can send any amount you wish.
          </p>
          <ol className="mt-5 max-w-md space-y-2 text-sm">
            <Step n={1}>Scan the code with PhonePe or another UPI app.</Step>
            <Step n={2}>Check that the name is Satyam Sanu.</Step>
            <Step n={3}>Type the amount you want to give.</Step>
          </ol>
          <p className="mt-5 text-sm text-muted-foreground">
            It is a gift, so it does not unlock anything extra in your account.
          </p>
        </div>

        <figure className="mx-auto w-full max-w-64">
          {/* White behind the code in both themes: many scanners cannot read it inverted. */}
          <div className="overflow-hidden rounded-lg bg-white">
            <Image
              src="/support-qr.png"
              alt="UPI QR code that pays Satyam Sanu"
              width={720}
              height={720}
              unoptimized
              className="h-auto w-full [image-rendering:pixelated]"
            />
          </div>
          <figcaption className="mt-3 text-center text-sm font-semibold">Satyam Sanu</figcaption>
          <a
            href="/support-qr.png"
            download="lyff-support-qr.png"
            className="mt-2 flex h-10 items-center justify-center gap-2 rounded-md border border-support/50 text-sm font-medium hover:bg-support/15"
          >
            <Download className="size-4" />
            Save the QR code
          </a>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Reading this on your phone? Save it, then open it from your UPI app&apos;s scanner.
          </p>
        </figure>
      </div>
    </section>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-support/20 text-xs font-semibold tabular-nums">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}

/** Questions and feedback, by email. */
export function ContactTeam() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="surface scroll-mt-20 p-6 sm:p-8">
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div>
          <span className="flex size-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <MessageCircle className="size-5" />
          </span>
          <h2 id="contact-title" className="mt-4 text-3xl font-semibold tracking-tight">
            Talk to the team
          </h2>
          <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
            Ask a question, tell us what you think, or report something that does not work.
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
