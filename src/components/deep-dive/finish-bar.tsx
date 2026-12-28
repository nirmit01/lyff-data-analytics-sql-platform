"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { ArrowRight, Bookmark, Check } from "lucide-react";
import { Button } from "@/components/ui";
import { setDeepDiveStatus, toggleDeepDiveBookmark } from "@/app/deep-dive-actions";
import { cn } from "@/lib/utils";

type Status = "NOT_STARTED" | "ATTEMPTED" | "SOLVED" | "NEEDS_REVIEW";
type Next = { href: string; title: string } | null;

/**
 * The end of a library page: say you are done, and go to the next one.
 *
 * One click does both. It used to be four buttons in a side column, and then a
 * trip back to the list to find what came next.
 */
export function FinishBar({
  contentId,
  reading,
  status,
  next,
}: {
  contentId: string;
  /** Something to read, as opposed to something to solve. */
  reading: boolean;
  status: Status;
  next: Next;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(status);

  function finish(to: Status, advance: boolean) {
    start(async () => {
      setCurrent(to);
      await setDeepDiveStatus(contentId, to);
      if (advance && next) router.push(next.href);
    });
  }

  return (
    <div className="surface flex flex-wrap items-center justify-between gap-3 p-4">
      {current === "SOLVED" ? (
        <p className="flex items-center gap-2 text-sm">
          <span className="flex size-6 items-center justify-center rounded-full bg-easy/15 text-easy">
            <Check className="size-4" />
          </span>
          {reading ? "Read" : "Solved"}
          <button
            type="button"
            disabled={pending}
            onClick={() => finish("NOT_STARTED", false)}
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Undo
          </button>
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={pending} onClick={() => finish("SOLVED", reading)}>
            <Check className="size-4" />
            {!reading ? "I solved it" : next ? "Mark as read, go to next" : "Mark as read"}
          </Button>
          <Button
            variant="outline"
            disabled={pending}
            aria-pressed={current === "NEEDS_REVIEW"}
            className={cn(current === "NEEDS_REVIEW" && "border-medium bg-medium/10")}
            onClick={() => finish("NEEDS_REVIEW", false)}
          >
            {current === "NEEDS_REVIEW" ? "Marked to revisit" : "Come back to this"}
          </Button>
        </div>
      )}
      {next && (
        <Link
          href={next.href}
          className="flex min-w-0 max-w-full items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <span className="truncate">Next: {next.title}</span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      )}
    </div>
  );
}

export function SaveButton({ contentId, saved }: { contentId: string; saved: boolean }) {
  const [pending, start] = useTransition();
  const [current, setCurrent] = useOptimistic(saved);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      aria-pressed={current}
      onClick={() =>
        start(async () => {
          setCurrent(!current);
          await toggleDeepDiveBookmark(contentId);
        })
      }
    >
      <Bookmark className={cn("size-4", current && "fill-primary text-primary")} />
      {current ? "Saved" : "Save"}
    </Button>
  );
}
