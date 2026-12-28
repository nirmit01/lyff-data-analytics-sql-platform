import { Bookmark } from "lucide-react";
import { QuestionRow, type RowState } from "@/components/question-row";
import { Badge, EmptyState } from "@/components/ui";
import { DD_STATUS_LABEL, DD_TYPE_LABEL, DIFFICULTY_CLASS } from "@/lib/utils";

export type ListRow = {
  id: string;
  href: string;
  title: string;
  category: string;
  difficulty: string;
  contentType: string;
  company: string | null;
  status: string;
  bookmarked: boolean;
};

const STATE: Record<string, RowState> = { SOLVED: "done", NEEDS_REVIEW: "started", ATTEMPTED: "started" };

/** A topic's items, grouped so a long one can be scanned. */
export function ContentList({ rows }: { rows: ListRow[] }) {
  if (rows.length === 0) {
    return <EmptyState title="Nothing matches those filters" body="Try clearing one of them." />;
  }

  const groups = new Map<string, ListRow[]>();
  for (const r of rows) groups.set(r.category, [...(groups.get(r.category) ?? []), r]);

  return (
    <div className="space-y-5">
      {[...groups.entries()].map(([category, items]) => (
        <section key={category}>
          <h2 className="mb-2 text-sm font-semibold">{category}</h2>
          <div className="surface divide-y divide-border overflow-hidden">
            {items.map((r) => {
              const reading = r.contentType === "CONCEPT" || r.contentType === "INDUSTRY_PRIMER";
              return (
                <QuestionRow
                  key={r.id}
                  href={r.href}
                  title={r.title}
                  detail={
                    [r.company, r.contentType === "CASE" && DD_TYPE_LABEL.CASE]
                      .filter(Boolean)
                      .join(" · ") || undefined
                  }
                  state={STATE[r.status] ?? "none"}
                  stateLabel={reading && r.status === "SOLVED" ? "Read" : DD_STATUS_LABEL[r.status]}
                >
                  {r.bookmarked && <Bookmark className="size-4 fill-primary text-primary" aria-label="Saved" />}
                  <Badge className={DIFFICULTY_CLASS[r.difficulty]}>{r.difficulty}</Badge>
                </QuestionRow>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
