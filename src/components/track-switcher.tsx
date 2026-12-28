import Link from "next/link";
import { Layers } from "lucide-react";

/**
 * Shows which track you are preparing for, and nothing else.
 *
 * This used to be a dropdown of all five. Choosing a track is a decision you
 * make once at sign-up and revisit rarely, so putting it behind a control you
 * can open by accident on every page added friction to the common case and
 * invited mis-selection. The choice now lives where it belongs — the welcome
 * step, and a page of its own — and this is a label with a way back to it.
 */
export function TrackSwitcher({ active }: { active: string }) {
  return (
    <Link
      href="/tracks"
      className="flex items-center gap-2 rounded-md border border-border px-3 py-2 transition-colors hover:border-primary/40 hover:bg-accent"
    >
      <Layers className="size-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="stat-label">Preparing for</span>
          <span className="text-[11px] text-muted-foreground">Change</span>
        </span>
        <span className="mt-0.5 block text-sm font-medium leading-snug">{active}</span>
      </span>
    </Link>
  );
}
