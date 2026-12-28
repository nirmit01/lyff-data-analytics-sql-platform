import {
  BarChart3,
  Brain,
  ClipboardList,
  Lightbulb,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "Data Analyst": BarChart3,
  "Data Science": Brain,
  "Product Management": Lightbulb,
  "Business Analyst": ClipboardList,
  Custom: SlidersHorizontal,
};

/** A track's mark, in that track's own colour wherever it appears. */
export function TrackIcon({ track, className }: { track: string; className?: string }) {
  const Icon = ICONS[track] ?? SlidersHorizontal;
  return (
    <span
      data-track={track}
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
