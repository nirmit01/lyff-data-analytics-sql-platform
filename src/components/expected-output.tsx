import { Card, CardContent, CardHeader, CardTitle } from "./ui";
import { mysqlNotesFor } from "@/lib/sql-dialect";

/**
 * What the query is supposed to return, shown BEFORE you write it.
 *
 * A prompt alone leaves the column list to be guessed at — "revenue per
 * category" does not say whether the category comes back, what the measure is
 * called, or how many rows to expect. Grading compares result sets, so a query
 * that is conceptually right and shaped differently is marked wrong, and the
 * feedback arrives only after you submit. Showing the target up front makes the
 * task "produce this" instead.
 *
 * The shape is captured at seed time by running the reference solution, so it
 * cannot drift from the answer the way a hand-written example would.
 */

type Shape = { columns: string[]; rows: unknown[][]; totalRows: number };

function parseShape(json: string | null): Shape | null {
  if (!json) return null;
  try {
    const s = JSON.parse(json) as Shape;
    return Array.isArray(s.columns) && s.columns.length > 0 ? s : null;
  } catch {
    return null;
  }
}

const cell = (v: unknown) =>
  v === null ? <span className="text-muted-foreground/60 italic">NULL</span> : String(v);

export function ExpectedOutput({
  expectedShape,
  solution,
}: {
  expectedShape: string | null;
  solution: string | null;
}) {
  const shape = parseShape(expectedShape);
  const notes = mysqlNotesFor(solution);
  if (!shape && notes.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>What your query should return</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {shape && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {shape.columns.map((c) => (
                <code
                  key={c}
                  className="rounded border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary"
                >
                  {c}
                </code>
              ))}
              <span className="text-xs text-muted-foreground">
                {shape.totalRows} {shape.totalRows === 1 ? "row" : "rows"}
              </span>
            </div>

            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="bg-muted/40">
                    {shape.columns.map((c) => (
                      <th
                        key={c}
                        className="whitespace-nowrap px-3 py-2 text-left font-medium text-muted-foreground"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {shape.rows.map((row, i) => (
                    <tr key={i} className="border-t border-border">
                      {row.map((v, j) => (
                        <td key={j} className="whitespace-nowrap px-3 py-1.5 tabular-nums">
                          {cell(v)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-muted-foreground">
              The first {shape.rows.length} of {shape.totalRows} rows, to show the format. Column
              names are not graded — the values and their order are.
            </p>
          </>
        )}

        {notes.length > 0 ? (
          <div className="space-y-3 rounded-md border border-border bg-muted/20 p-3">
            <div className="text-xs font-medium">Writing this in MySQL</div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The practice database is Postgres, and this solution uses syntax MySQL spells
              differently. Interviews are usually MySQL, so both are worth knowing.
            </p>
            {notes.map((n) => (
              <div key={n.postgres} className="space-y-1">
                <div className="grid gap-1 sm:grid-cols-2">
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Postgres
                    </div>
                    <pre className="overflow-x-auto rounded bg-background px-2 py-1 font-mono text-[11px]">
                      {n.postgres}
                    </pre>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      MySQL
                    </div>
                    <pre className="overflow-x-auto rounded bg-background px-2 py-1 font-mono text-[11px]">
                      {n.mysql}
                    </pre>
                  </div>
                </div>
                {n.why && <p className="text-[11px] leading-relaxed text-muted-foreground">{n.why}</p>}
              </div>
            ))}
          </div>
        ) : (
          solution && (
            <p className="rounded-md border border-border bg-muted/20 p-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Runs on MySQL too.</span> This solution
              avoids Postgres-only syntax, so the same query works in an interview.
            </p>
          )
        )}
      </CardContent>
    </Card>
  );
}
