/**
 * Answers per day as columns.
 *
 * One series, so no legend. The day names are the axis and the tallest column
 * carries its number; every other value is on hover and in the text version.
 */
export function DayColumns({ days }: { days: { date: string; count: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const peak = days.findIndex((d) => d.count === max);
  const name = (date: string, weekday: "short" | "long") =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday });

  return (
    <figure>
      <div className="flex h-36 gap-2 border-b border-border" aria-hidden>
        {days.map((d, i) => (
          <div key={d.date} className="group relative flex flex-1 flex-col items-center justify-end">
            <span
              className={`mb-1 text-xs tabular-nums ${i === peak ? "" : "opacity-0 transition-opacity group-hover:opacity-100"}`}
            >
              {d.count}
            </span>
            <span
              className="w-full max-w-6 rounded-t bg-primary transition-opacity group-hover:opacity-80"
              style={{ height: `${(d.count / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 text-center text-xs text-muted-foreground" aria-hidden>
        {days.map((d) => (
          <span key={d.date} className="flex-1">
            {name(d.date, "short")}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {days.map((d) => `${name(d.date, "long")}: ${d.count}`).join(", ")}
      </figcaption>
    </figure>
  );
}
