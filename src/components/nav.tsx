"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  CalendarCheck,
  Layers,
  Database,
  Table2,
  BarChart3,
  PieChart,
  Sigma,
  Dices,
  Code2,
  Activity,
  Calculator,
  Braces,
  Brain,
  Lightbulb,
  Briefcase,
  Compass,
  Search,
  Bookmark,
  LineChart,
  Grid3x3,
  History,
  Building2,
  Settings as SettingsIcon,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  LogOut,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui";
import { signOutAction } from "@/app/auth-actions";

import { TrackSwitcher } from "./track-switcher";

export type NavUser = { id: string; email: string; name: string | null };

type Item = { href: string; label: string; icon: LucideIcon };
type Group = { title: string; items: Item[]; defaultOpen: (pathname: string, search: URLSearchParams) => boolean };

const TOP: Item[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/today", label: "Today's Plan", icon: CalendarCheck },
  { href: "/tracks", label: "Tracks", icon: Layers },
];

/**
 * The Data Analyst track, in the order these skills actually get tested.
 *
 * It deliberately spans both content systems: SQL, Statistics, Probability,
 * Python and Guesstimates come from the Daily Practice bank (`/bank/...`),
 * while Excel, Power BI, Tableau and Root Cause Analysis were originally
 * library-only. Before this grouping a data analyst had to know which of the
 * two systems a skill happened to live in to find it at all.
 */
const DATA_ANALYST: Item[] = [
  { href: "/bank/sql", label: "SQL", icon: Database },
  { href: "/bank/excel", label: "Excel", icon: Table2 },
  { href: "/bank/power-bi", label: "Power BI", icon: BarChart3 },
  { href: "/bank/tableau", label: "Tableau", icon: PieChart },
  { href: "/bank/statistics", label: "Statistics", icon: Sigma },
  { href: "/bank/probability", label: "Probability", icon: Dices },
  { href: "/bank/python", label: "Python", icon: Code2 },
  { href: "/bank/root-cause", label: "Root Cause Analysis", icon: Activity },
  { href: "/bank/guesstimate", label: "Guesstimates", icon: Calculator },
];

const GROUPS: Group[] = [
  {
    title: "Data Analyst",
    defaultOpen: (p, s) =>
      DATA_ANALYST.some((i) => {
        const [path, query] = i.href.split("?");
        if (p !== path) return false;
        if (!query) return true;
        const want = new URLSearchParams(query);
        return [...want].every(([k, v]) => s.get(k) === v);
      }) ||
      // On a Library page with no scoping at all, the Data Analyst group is
      // still the most likely place the user came from.
      (p.startsWith("/deep-dive/learn") && !s.get("domain") && !s.get("topic")),
    items: DATA_ANALYST,
  },
  {
    title: "Product & Consulting",
    defaultOpen: (_p, s) => s.get("domain") === "PRODUCT" || s.get("domain") === "CONSULTING",
    items: [
      { href: "/deep-dive/learn?domain=PRODUCT", label: "Product — Learn", icon: Lightbulb },
      { href: "/deep-dive/practice?domain=PRODUCT", label: "Product — Practice", icon: Lightbulb },
      { href: "/deep-dive/learn?domain=CONSULTING", label: "Consulting — Learn", icon: Briefcase },
      { href: "/deep-dive/practice?domain=CONSULTING", label: "Consulting — Practice", icon: Briefcase },
    ],
  },
  {
    title: "Broader DS",
    defaultOpen: (p) => p === "/bank/dsa" || p === "/bank/ml",
    items: [
      { href: "/bank/dsa", label: "DSA", icon: Braces },
      { href: "/bank/ml", label: "Machine Learning", icon: Brain },
    ],
  },
  {
    title: "Library",
    defaultOpen: (p) =>
      p === "/deep-dive" || p === "/deep-dive/search" || p === "/deep-dive/bookmarks",
    items: [
      { href: "/deep-dive", label: "All streams", icon: Compass },
      { href: "/deep-dive/search", label: "Search", icon: Search },
      { href: "/deep-dive/bookmarks", label: "Bookmarks", icon: Bookmark },
    ],
  },
  {
    title: "Insight",
    defaultOpen: (p) =>
      ["/progress", "/patterns", "/review", "/companies", "/deep-dive/progress"].includes(p),
    items: [
      { href: "/progress", label: "Daily Practice progress", icon: LineChart },
      { href: "/deep-dive/progress", label: "Library progress", icon: LineChart },
      { href: "/patterns", label: "Pattern coverage", icon: Grid3x3 },
      { href: "/review", label: "Weekly review", icon: History },
      { href: "/companies", label: "Companies", icon: Building2 },
    ],
  },
];

function ThemeToggle({ initialTheme }: { initialTheme: "dark" | "light" }) {
  const [theme, setTheme] = useState<"dark" | "light">(initialTheme);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    // Cookie, not localStorage, so the server can render the right class and
    // there is no flash on the next navigation.
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.classList.toggle("dark", next === "dark");
  }

  return (
    <Button variant="ghost" size="sm" onClick={toggle} className="w-full justify-start gap-2">
      {theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}
      {theme === "dark" ? "Dark" : "Light"}
    </Button>
  );
}

function NavLink({ item, active, onNavigate }: { item: Item; active: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors",
        active
          ? "bg-secondary font-medium text-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function CollapsibleGroup({
  group,
  isActive,
  onNavigate,
  pathname,
  search,
}: {
  group: Group;
  isActive: (href: string) => boolean;
  onNavigate: () => void;
  pathname: string;
  search: URLSearchParams;
}) {
  const [open, setOpen] = useState(() => group.defaultOpen(pathname, search));

  return (
    <div className="pt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-md px-3 py-1 text-left"
        aria-expanded={open}
      >
        <span className="stat-label">{group.title}</span>
        <ChevronDown
          className={cn("size-3.5 text-muted-foreground transition-transform", !open && "-rotate-90")}
        />
      </button>
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {group.items.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(item.href)} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

function NavContent({
  user,
  initialTheme,
  activeTrack,
  onNavigate,
}: {
  user: NavUser;
  initialTheme: "dark" | "light";
  activeTrack: string;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const params = useSearchParams();

  /**
   * Several entries share a pathname and differ only by `?topic=` or
   * `?domain=` (Excel and Power BI are both /deep-dive/learn), so matching on
   * pathname alone would light up a whole group at once. A link with no query
   * is active only when no scoping parameter is present at all.
   */
  const isActive = (href: string) => {
    const [path, query] = href.split("?");
    if (pathname !== path) return false;
    if (!query) return !params.get("domain") && !params.get("topic");
    const want = new URLSearchParams(query);
    return [...want].every(([k, v]) => params.get(k) === v);
  };

  return (
    <div className="flex h-full flex-col p-4">
      <Link href="/" className="mb-4 hidden px-2 lg:block">
        <div className="text-sm font-semibold tracking-tight">LYFF</div>
        <div className="text-xs text-muted-foreground">Late Your Fate Forward</div>
      </Link>

      <div className="mb-4">
        <TrackSwitcher active={activeTrack} />
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto">
        {TOP.map((item) => (
          <NavLink key={item.href} item={item} active={isActive(item.href)} onNavigate={onNavigate} />
        ))}
        {GROUPS.map((group) => (
          <CollapsibleGroup
            key={group.title}
            group={group}
            isActive={isActive}
            onNavigate={onNavigate}
            pathname={pathname}
            search={params}
          />
        ))}
        <div className="pt-2">
          <NavLink
            item={{ href: "/settings", label: "Settings", icon: SettingsIcon }}
            active={isActive("/settings")}
            onNavigate={onNavigate}
          />
        </div>
      </nav>

      <div className="mt-4 space-y-1 border-t border-border pt-3">
        <div className="px-3 pb-1">
          <div className="truncate text-sm font-medium" title={user.name ?? user.email}>
            {user.name ?? user.email.split("@")[0]}
          </div>
          <div className="truncate text-xs text-muted-foreground" title={user.email}>
            {user.email}
          </div>
        </div>
        <ThemeToggle initialTheme={initialTheme} />
        <form action={signOutAction}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}

export function Sidebar({
  initialTheme,
  user,
  activeTrack,
}: {
  initialTheme: "dark" | "light";
  user: NavUser;
  activeTrack: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between border-b border-border p-4 lg:hidden">
        <Link href="/" className="text-sm font-semibold">
          LYFF
        </Link>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-2">
          <Menu className="size-4" />
          Menu
        </Button>
      </div>

      {/* Desktop: a sticky, always-visible column. */}
      <aside className="hidden border-r border-border bg-card/40 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-60 lg:shrink-0">
        <NavContent
          user={user}
          initialTheme={initialTheme}
          activeTrack={activeTrack}
          onNavigate={() => {}}
        />
      </aside>

      {/* Mobile: a slide-over drawer with a backdrop, not the desktop sidebar collapsed in place. */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-hidden />
          <div className="animate-fade-in absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r border-border bg-background shadow-2xl">
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-semibold">LYFF</span>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="size-4" />
              </Button>
            </div>
            <NavContent user={user} initialTheme={initialTheme} activeTrack={activeTrack} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
