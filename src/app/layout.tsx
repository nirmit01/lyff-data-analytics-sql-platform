import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { Sidebar } from "@/components/nav";
import { SearchBar } from "@/components/search-bar";
import { Toaster } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { activeTrackFor } from "@/lib/plan-service";
import { TRACK_THEME, type Track } from "@/data/types";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "LYFF — Late Your Fate Forward",
  description:
    "A daily, time-budgeted interview preparation system. Maximum preparation value per 150 minutes.",
};

/**
 * The theme is stored in a cookie rather than localStorage so the server can
 * render the correct class on <html> directly. That removes both the
 * flash-of-wrong-theme AND the inline bootstrap script React warns about.
 */
/**
 * Signed out, the layout gets out of the way entirely: the landing page and the
 * auth screens have different shapes, so each renders its own frame rather than
 * sharing one that has to guess which it is wrapping.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [store, user] = await Promise.all([cookies(), getCurrentUser()]);
  const theme = store.get("theme")?.value === "light" ? "light" : "dark";

  const activeTrack = user ? await activeTrackFor(user.id) : null;
  // Overriding the two accent variables on <html> re-themes the whole app for
  // the track you are preparing for, without touching the neutral surfaces.
  const accent = activeTrack ? TRACK_THEME[activeTrack as Track] : undefined;

  return (
    <html
      lang="en"
      className={cn(inter.variable, theme === "dark" ? "dark" : undefined)}
      style={
        accent
          ? ({ "--primary": accent.primary, "--ring": accent.ring } as React.CSSProperties)
          : undefined
      }
      suppressHydrationWarning
    >
      <body>
        {user ? (
          <div className="flex min-h-screen flex-col lg:flex-row">
            <Sidebar initialTheme={theme} user={user} activeTrack={activeTrack!} />
            <main className="min-w-0 flex-1">
              {/* One search box, on every page, covering the whole app. */}
              <div className="sticky top-0 z-30 hidden border-b border-border bg-background/85 backdrop-blur lg:block">
                <div className="mx-auto max-w-5xl px-8 py-2.5">
                  <div className="max-w-md">
                    <SearchBar />
                  </div>
                </div>
              </div>
              <div className="mx-auto max-w-5xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">{children}</div>
            </main>
          </div>
        ) : (
          children
        )}
        <Toaster />
      </body>
    </html>
  );
}
