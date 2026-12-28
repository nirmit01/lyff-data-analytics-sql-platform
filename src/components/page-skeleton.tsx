import { Skeleton } from "@/components/ui";

/** Every page is rendered per request, so show its shape while it arrives. */
export function PageSkeleton() {
  return (
    <div className="w-full space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
