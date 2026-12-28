"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { parseSchema } from "@/lib/sql-schema";
import {
  gradeNumericAction,
  gradeSqlAction,
  practiceSampleAction,
  runSqlAction,
  type SampleTable,
  type SqlRunResult,
} from "@/app/verify-actions";
import { Badge, Button } from "./ui";
import { cn } from "@/lib/utils";

type Grid = { columns: string[]; rows: unknown[][]; rowCount: number; truncated: boolean };

export type AnswerPanelProps = {
  questionId: string;
  verification: string; // "sql" | "numeric" | "self"
  /** Called when the app grades the attempt objectively. */
  onGraded?: (correct: boolean, submission: string) => void;
  schema?: string;
  /**
   * The exact quantity wanted, e.g. "Probability of winning if you switch".
   * Without this a question like "Should you switch?" gives no clue that the
   * grader is expecting 2/3.
   */
  ask?: string;
};

function ResultGrid({ grid, label }: { grid: Grid; label: string }) {
  if (grid.columns.length === 0) {
    return <p className="text-xs text-muted-foreground">{label}: no columns returned.</p>;
  }
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="stat-label">{label}</span>
        <span className="text-[11px] text-muted-foreground">
          {grid.rowCount} row{grid.rowCount === 1 ? "" : "s"}
          {grid.truncated && " (showing first few)"}
        </span>
      </div>
      <div className="max-h-64 overflow-auto rounded-md border border-border">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 bg-secondary">
            <tr>
              {grid.columns.map((c) => (
                <th key={c} className="whitespace-nowrap px-2 py-1.5 text-left font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((row, i) => (
              <tr key={i} className="border-t border-border">
                {row.map((cell, j) => (
                  <td key={j} className="whitespace-nowrap px-2 py-1 tabular-nums">
                    {cell === null || cell === undefined ? (
                      <span className="text-muted-foreground">NULL</span>
                    ) : cell instanceof Date ? (
                      cell.toISOString().slice(0, 10)
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Verdict({ correct, children }: { correct: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-md border p-3 text-sm",
        correct ? "border-easy/40 bg-easy/10 text-easy" : "border-medium/40 bg-medium/10 text-medium",
      )}
    >
      <span className="mr-2 font-semibold">{correct ? "✓ Correct" : "✗ Not yet"}</span>
      <span className="text-foreground/90">{children}</span>
    </div>
  );
}

// ------------------------------------------------------------------ SQL
/**
 * Tables and columns, one click from the editor.
 *
 * This replaces a dump of the CREATE TABLE script. While writing a query you
 * want to check a column's name and type it, not read constraints.
 */
function SchemaBrowser({ schema, onInsert }: { schema: string; onInsert: (text: string) => void }) {
  const tables = useMemo(() => parseSchema(schema), [schema]);
  const [open, setOpen] = useState<string | null>(null);
  const [samples, setSamples] = useState<SampleTable[] | null>(null);
  const [loading, setLoading] = useState(false);
  const current = tables.find((t) => t.name === open);
  const sample = samples?.find((s) => s.table === open);

  function loadSamples() {
    setLoading(true);
    practiceSampleAction()
      .then(setSamples)
      .finally(() => setLoading(false));
  }

  return (
    <div>
      <div className="mb-1.5 text-sm font-medium">Tables</div>
      <div className="flex flex-wrap gap-1.5">
        {tables.map((t) => (
          <button
            type="button"
            key={t.name}
            aria-expanded={open === t.name}
            onClick={() => setOpen((o) => (o === t.name ? null : t.name))}
            className={cn(
              "rounded-md border px-2 py-1 font-mono text-xs transition-colors",
              open === t.name
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      {current && (
        <div className="mt-2 space-y-2 rounded-md border border-border bg-secondary/30 p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {current.columns.map((c) => (
              <button
                type="button"
                key={c.name}
                onClick={() => onInsert(c.name)}
                title={`Insert ${c.name}`}
                className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[11px] hover:border-primary"
              >
                {c.name} <span className="text-muted-foreground">{c.type}</span>
              </button>
            ))}
          </div>
          {sample ? (
            <ResultGrid
              grid={{ columns: sample.columns, rows: sample.rows, rowCount: sample.rows.length, truncated: false }}
              label="Sample rows"
            />
          ) : (
            <button
              type="button"
              onClick={loadSamples}
              disabled={loading}
              className="text-xs text-primary hover:underline disabled:opacity-60"
            >
              {loading ? "Loading rows…" : "Show sample rows"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function SqlWorkspace({ questionId, onGraded, schema }: AnswerPanelProps) {
  const [sql, setSql] = useState("");
  const [run, setRun] = useState<SqlRunResult | null>(null);
  const [grade, setGrade] = useState<Awaited<ReturnType<typeof gradeSqlAction>> | null>(null);
  const [pending, start] = useTransition();
  const editor = useRef<HTMLTextAreaElement>(null);

  function insert(text: string) {
    const el = editor.current;
    const from = el?.selectionStart ?? sql.length;
    const to = el?.selectionEnd ?? sql.length;
    setSql(sql.slice(0, from) + text + sql.slice(to));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(from + text.length, from + text.length);
    });
  }

  const doRun = () =>
    start(async () => {
      setGrade(null);
      setRun(await runSqlAction(sql));
    });

  const doSubmit = () =>
    start(async () => {
      setRun(null);
      const g = await gradeSqlAction(questionId, sql);
      setGrade(g);
      if (g.graded) onGraded?.(g.correct, sql);
    });

  return (
    <div className="space-y-3">
      {schema && <SchemaBrowser schema={schema} onInsert={insert} />}

      <textarea
        ref={editor}
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        spellCheck={false}
        rows={11}
        aria-label="SQL query"
        placeholder="SELECT ..."
        className="w-full resize-y rounded-md border border-border bg-background p-3 font-mono text-[13px] leading-relaxed focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!sql.trim() || pending) return;
            if (e.shiftKey) doSubmit();
            else doRun();
          }
        }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={doRun} disabled={pending || !sql.trim()}>
          {pending ? "Running…" : "Run"}
        </Button>
        <Button size="sm" onClick={doSubmit} disabled={pending || !sql.trim()}>
          Submit answer
        </Button>
        <span className="text-[11px] text-muted-foreground">
          Ctrl+Enter runs, Ctrl+Shift+Enter submits
        </span>
      </div>

      {run && !run.ok && (
        <pre className="whitespace-pre-wrap rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          {run.error}
        </pre>
      )}
      {run && run.ok && <ResultGrid grid={run} label="Your result" />}

      {grade && !grade.graded && <p className="text-sm text-muted-foreground">{grade.error}</p>}
      {grade && grade.graded && (
        <div className="space-y-3">
          <Verdict correct={grade.correct}>{grade.feedback}</Verdict>
          {grade.user && <ResultGrid grid={grade.user} label="Your result" />}
          {!grade.correct && grade.expected && <ResultGrid grid={grade.expected} label="Expected result" />}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------- Numeric
function NumericWorkspace({ questionId, onGraded, ask }: AnswerPanelProps) {
  const [value, setValue] = useState("");
  const [grade, setGrade] = useState<Awaited<ReturnType<typeof gradeNumericAction>> | null>(null);
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      const g = await gradeNumericAction(questionId, value);
      setGrade(g);
      if (g.graded) onGraded?.(g.correct, value);
    });

  return (
    <div className="space-y-3">
      <div>
        <span className="stat-label">Your answer</span>
        {ask && <p className="mt-0.5 text-sm font-medium text-foreground">{ask}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && value.trim() && submit()}
          placeholder="e.g. 1/6, 0.167, 16.7%, 2.5 million"
          className="h-9 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
        />
        <Button size="sm" onClick={submit} disabled={pending || !value.trim()}>
          {pending ? "Checking…" : "Check answer"}
        </Button>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Fractions, decimals, percentages and shorthand like &ldquo;2.5m&rdquo; or &ldquo;80 crore&rdquo; are accepted.
      </p>

      {grade && !grade.graded && <p className="text-sm text-muted-foreground">{grade.error}</p>}
      {grade && grade.graded && (
        <div className="space-y-2">
          <Verdict correct={grade.correct}>{grade.feedback}</Verdict>
          {grade.note && <p className="text-xs text-muted-foreground">{grade.note}</p>}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- entry
export function AnswerPanel(props: AnswerPanelProps) {
  if (props.verification === "sql") return <SqlWorkspace {...props} />;
  if (props.verification === "numeric") return <NumericWorkspace {...props} />;
  return null;
}

/** Small label showing how a question is graded. */
export function VerificationBadge({ verification }: { verification: string }) {
  if (verification === "sql") {
    return <Badge className="border-easy/30 bg-easy/10 text-easy">auto-graded · SQL</Badge>;
  }
  if (verification === "numeric") {
    return <Badge className="border-easy/30 bg-easy/10 text-easy">auto-graded · answer</Badge>;
  }
  return <Badge>self-graded</Badge>;
}
