import Link from "next/link";
import { Flame, Heart } from "lucide-react";
import { LinkButton } from "./ui";

/** The top bar on pages a signed-out visitor can open. */
export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Flame className="size-5 text-medium" />
          <span className="text-sm font-semibold tracking-tight">LYFF</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">Late Your Fate Forward</span>
        </Link>
        <span className="flex items-center gap-1">
          <LinkButton variant="ghost" href="/support" className="px-2.5 sm:px-4" aria-label="Support and contact">
            <Heart className="size-4 fill-current text-support" />
            <span className="hidden sm:inline">Support</span>
          </LinkButton>
          <LinkButton variant="ghost" href="/signin" className="px-2.5 sm:px-4">
            Sign in
          </LinkButton>
          <LinkButton href="/signup">Get started</LinkButton>
        </span>
      </div>
    </header>
  );
}
