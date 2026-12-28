import { requireUserPage } from "@/lib/auth";
import { bookmarks } from "@/lib/deep-dive-service";
import { QuestionRow } from "@/components/question-row";
import { Badge, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { DD_STATUS_LABEL, DIFFICULTY_CLASS } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const user = await requireUserPage("/library/saved");
  const items = await bookmarks(user.id);

  return (
    <div className="space-y-5">
      <PageHeader title="Saved" back={{ href: "/library", label: "Library" }}>
        Everything you saved to come back to.
      </PageHeader>

      {items.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          body="Press Save on any Library page and it will be here."
          action={<LinkButton href="/library">Open the Library</LinkButton>}
        />
      ) : (
        <div className="surface divide-y divide-border overflow-hidden">
          {items.map((r) => (
            <QuestionRow
              key={r.id}
              href={`/library/content/${r.id}`}
              title={r.title}
              detail={r.sectionName}
              state={r.status === "SOLVED" ? "done" : r.status === "NOT_STARTED" ? "none" : "started"}
              stateLabel={DD_STATUS_LABEL[r.status]}
            >
              <Badge className={DIFFICULTY_CLASS[r.difficulty]}>{r.difficulty}</Badge>
            </QuestionRow>
          ))}
        </div>
      )}
    </div>
  );
}
