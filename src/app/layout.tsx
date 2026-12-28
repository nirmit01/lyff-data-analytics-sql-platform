import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { FullScreenToggle } from "@/components/full-screen";
import { Sidebar } from "@/components/nav";
import { SearchBar } from "@/components/search-bar";
import { TimeZone } from "@/components/time-zone";
import { Toaster } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { activeTrackFor } from "@/lib/plan-service";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "LYFF — Late Your Fate Forward",
  description:
    "One set of interview questions a day, picked for your role, your time and your weak spots.",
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

  const fullScreen = store.get("focus")?.value === "on";

  const activeTrack = user ? await activeTrackFor(user.id) : null;

  return (
    <html
      lang="en"
      className={cn(inter.variable, display.variable, theme === "dark" && "dark")}
      // Themes the whole app for the track you are preparing for; see globals.css.
      data-track={activeTrack ?? undefined}
      data-focus={fullScreen ? "on" : undefined}
      suppressHydrationWarning
    >
      <body>
        {user ? (
          <div className="flex min-h-screen flex-col lg:flex-row">
            <Sidebar initialTheme={theme} user={user} activeTrack={activeTrack!} />
            <main className="min-w-0 flex-1">
              {/* One search box, on every page, covering the whole app. */}
              <div data-chrome className="sticky top-0 z-30 hidden border-b border-border bg-background/85 backdrop-blur lg:block">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-8 py-2.5">
                  <div className="w-full max-w-md">
                    <SearchBar />
                  </div>
                  <FullScreenToggle initial={fullScreen} place="bar" />
                </div>
              </div>
              <FullScreenToggle initial={fullScreen} place="page" />
              <div data-page className="mx-auto max-w-5xl px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8">{children}</div>
            </main>
          </div>
        ) : (
          children
        )}
        <Toaster />
        <TimeZone />
      </body>
    </html>
  );
}
