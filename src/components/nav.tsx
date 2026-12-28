"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  Dumbbell,
  Flame,
  Heart,
  LogOut,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/app/auth-actions";
import { TrackSwitcher } from "./track-switcher";

export type NavUser = { id: string; email: string; name: string | null };

/**
 * Four places, not twenty-five links.
 *
 * The old sidebar listed every bank, library stream and insight page at once,
 * so finding the one thing to do meant reading all of them. Those pages still
 * exist; they are reached from inside the four they belong to.
 */
const DESTINATIONS: { href: string; label: string; icon: LucideIcon; owns: string[] }[] = [
  { href: "/today", label: "Today", icon: CalendarCheck, owns: ["/today"] },
  { href: "/practice", label: "Practice", icon: Dumbbell, owns: ["/practice", "/bank", "/question", "/companies"] },
  { href: "/progress", label: "Progress", icon: BarChart3, owns: ["/progress", "/patterns", "/review"] },
  { href: "/library", label: "Library", icon: BookOpen, owns: ["/library"] },
];

function activeHref(pathname: string): string | null {
  const owner = DESTINATIONS.find((d) =>
    d.owns.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );
  return owner?.href ?? null;
}

const iconButton =
  "flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

export function Sidebar({
  initialTheme,
  user,
  activeTrack,
}: {
  initialTheme: "dark" | "light";
  user: NavUser;
  activeTrack: string;
}) {
  const pathname = usePathname();
  const current = activeHref(pathname);
  const [theme, setTheme] = useState(initialTheme);
  const name = user.name ?? user.email.split("@")[0];

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    // Cookie, not localStorage, so the server renders the right class and there
    // is no flash on the next navigation.
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  const actions = (
    <>
      <button type="button" onClick={toggleTheme} aria-label="Switch theme" title="Switch theme" className={iconButton}>
        {theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </button>
      <Link href="/settings" aria-label="Settings" title="Settings" className={iconButton}>
        <SettingsIcon className="size-4" />
      </Link>
      <form action={signOutAction}>
        <button type="submit" aria-label="Sign out" title="Sign out" className={iconButton}>
          <LogOut className="size-4" />
        </button>
      </form>
    </>
  );

  return (
    <>
      {/* Phone: a slim top bar, and the destinations within thumb reach. */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2 lg:hidden">
        <Link href="/today" className="flex items-center gap-2 text-sm font-semibold">
          <Flame className="size-4 text-medium" />
          LYFF
        </Link>
        <div className="flex items-center">
          <Link
            href="/support"
            aria-label="Support and contact"
            className={cn(iconButton, "text-support hover:text-support")}
          >
            <Heart className="size-4 fill-current" />
          </Link>
          <Link href="/search" aria-label="Search" className={iconButton}>
            <Search className="size-4" />
          </Link>
          {actions}
        </div>
      </div>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {DESTINATIONS.map((d) => (
          <Link
            key={d.href}
            href={d.href}
            aria-current={current === d.href ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
              current === d.href ? "text-primary" : "text-muted-foreground",
            )}
          >
            <d.icon className="size-5" />
            {d.label}
          </Link>
        ))}
      </nav>

      <aside data-chrome className="hidden border-r border-border bg-card/40 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:shrink-0 lg:flex-col lg:p-3">
        <Link href="/today" className="mb-5 flex items-center gap-2.5 px-2 pt-1">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15">
            <Flame className="size-4 text-primary" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">LYFF</span>
            <span className="block text-[11px] text-muted-foreground">Late Your Fate Forward</span>
          </span>
        </Link>

        <nav aria-label="Main" className="space-y-1">
          {DESTINATIONS.map((d) => (
            <Link
              key={d.href}
              href={d.href}
              aria-current={current === d.href ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                current === d.href
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <d.icon className="size-4" />
              {d.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <Link
            href="/support"
            aria-current={pathname === "/support" ? "page" : undefined}
            className="flex items-center gap-2 rounded-md border border-support/50 bg-support/10 px-3 py-2 text-sm font-medium transition-colors hover:bg-support/20"
          >
            <Heart className="size-4 shrink-0 fill-current text-support" />
            Support and contact
          </Link>
          <TrackSwitcher active={activeTrack} />
          <div className="border-t border-border pt-2">
            <div className="truncate px-2 text-sm font-medium" title={user.email}>
              {name}
            </div>
            <div className="mt-1 flex items-center">{actions}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
