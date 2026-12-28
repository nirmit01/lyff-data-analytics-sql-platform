import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/progress", label: "Overview" },
  { href: "/review", label: "This week" },
  { href: "/patterns", label: "Patterns" },
  { href: "/companies", label: "Companies" },
  { href: "/deep-dive/progress", label: "Library" },
];

export function ProgressTabs({ active }: { active: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Progress</h1>
      <nav aria-label="Progress views" className="mt-3 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.href === active ? "page" : undefined}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors",
              t.href === active
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
