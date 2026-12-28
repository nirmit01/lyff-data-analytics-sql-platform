import { prisma } from "./db";
import { searchAll } from "./search";
import { SECTION_BY_SLUG, SECTIONS, type Domain } from "@/data/deep-dive/types";
import { CURRENT_CONTENT } from "./retired";

/**
 * Library queries.
 *
 * Every function takes `userId` first and scopes progress to that user, exactly
 * as `plan-service.ts` does. Nothing here writes to the Daily Practice tables.
 * It does read `Question`: most library questions are also in the practice bank,
 * and solving one there has to count here too.
 *
 * Like `plan-service.ts`, and unlike `auth.ts`, this module deliberately omits
 * the `server-only` marker. It touches no cookies and no Next-specific API, so
 * the marker would buy nothing while preventing the smoke script from
 * exercising these queries outside a request. Callers are all server
 * components and server actions.
 */

export type ProgressStatus = "NOT_STARTED" | "ATTEMPTED" | "SOLVED" | "NEEDS_REVIEW";

/** Statuses that count as "done" in a progress bar. */
const DONE: ProgressStatus[] = ["SOLVED"];

function parseArr(s: string | null | undefined): string[] {
  if (!s) return [];
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function parseCode(s: string | null | undefined): { lang: string; label?: string; code: string }[] {
  if (!s) return [];
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

const BANK_SOLVED = new Set(["solved", "solved_quickly", "solved_with_hint", "mastered"]);

function fromBankStatus(status: string | undefined): ProgressStatus {
  if (!status || status === "not_started") return "NOT_STARTED";
  if (BANK_SOLVED.has(status)) return "SOLVED";
  return status === "attempted" ? "ATTEMPTED" : "NEEDS_REVIEW";
}

type Twin = { questionId: string; status: ProgressStatus };

/**
 * Library questions that are also in the practice bank, keyed by library id.
 *
 * They used to be two copies with two ticks, so solving one in Today left it
 * unsolved here. The bank copy is the one you answer; its result wins, and an
 * older library mark still counts where the bank has none.
 */
async function bankTwins(userId: string): Promise<Map<string, Twin>> {
  const rows = await prisma.question.findMany({
    where: { deepDiveId: { not: null } },
    select: { id: true, deepDiveId: true, progress: { where: { userId }, select: { status: true } } },
  });
  return new Map(
    rows.map((r) => [
      r.deepDiveId!,
      { questionId: r.id, status: fromBankStatus(r.progress[0]?.status) },
    ]),
  );
}

function combinedStatus(own: string | undefined, twin: Twin | undefined): ProgressStatus {
  if (twin && twin.status !== "NOT_STARTED") return twin.status;
  return (own ?? "NOT_STARTED") as ProgressStatus;
}

const isReading = (contentType: string) =>
  contentType === "CONCEPT" || contentType === "INDUSTRY_PRIMER";

/** Counts per topic, for the Library page and each topic's header. */
export async function sectionSummaries(userId: string) {
  const [items, progress, twins] = await Promise.all([
    prisma.deepDiveContent.findMany({
      where: CURRENT_CONTENT,
      select: { id: true, section: true, contentType: true },
    }),
    prisma.deepDiveProgress.findMany({ where: { userId }, select: { contentId: true, status: true } }),
    bankTwins(userId),
  ]);
  const own = new Map(progress.map((p) => [p.contentId, p.status]));

  return SECTIONS.map((s) => {
    const count = { conceptTotal: 0, conceptDone: 0, questionTotal: 0, questionDone: 0 };
    for (const item of items) {
      if (item.section !== s.slug) continue;
      const done = DONE.includes(combinedStatus(own.get(item.id), twins.get(item.id)));
      if (isReading(item.contentType)) {
        count.conceptTotal++;
        if (done) count.conceptDone++;
      } else {
        count.questionTotal++;
        if (done) count.questionDone++;
      }
    }
    return { ...s, ...count, total: count.conceptTotal + count.questionTotal };
  });
}

export type ListFilters = {
  category?: string;
  difficulty?: string;
  sourceType?: string;
  company?: string;
  status?: string;
};

/** The list behind a Concepts or Questions page. */
export async function listContent(
  userId: string,
  section: string,
  kind: "concepts" | "questions",
  filters: ListFilters = {},
) {
  const types =
    kind === "concepts" ? ["CONCEPT", "INDUSTRY_PRIMER"] : ["QUESTION", "CASE", "GUESSTIMATE"];

  const [rows, twins] = await Promise.all([
    prisma.deepDiveContent.findMany({
      where: {
        ...CURRENT_CONTENT,
        section,
        contentType: { in: types },
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
        ...(filters.sourceType ? { sourceType: filters.sourceType } : {}),
        ...(filters.company ? { company: filters.company } : {}),
      },
      include: {
        progress: { where: { userId } },
        sources: true,
      },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    }),
    bankTwins(userId),
  ]);

  // Easy first. The database can only sort the words, which put Hard before Medium.
  const level = (d: string) => ["Easy", "Medium", "Hard"].indexOf(d);
  rows.sort((a, b) => a.category.localeCompare(b.category) || level(a.difficulty) - level(b.difficulty));

  const shaped = rows.map((r) => ({
    id: r.id,
    // Answer it where the answer counts; read it here when there is no bank copy.
    href: twins.has(r.id) ? `/question/${twins.get(r.id)!.questionId}` : `/library/content/${r.id}`,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty,
    contentType: r.contentType,
    sourceType: r.sourceType,
    company: r.company,
    role: r.role,
    question: r.question,
    tags: parseArr(r.tags),
    sourceCount: r.sources.length,
    status: combinedStatus(r.progress[0]?.status, twins.get(r.id)),
    bookmarked: r.progress[0]?.bookmarked ?? false,
  }));

  return filters.status ? shaped.filter((s) => s.status === filters.status) : shaped;
}

/** One content page, with its sources, progress and resolved related items. */
export async function getContent(userId: string, id: string) {
  const row = await prisma.deepDiveContent.findUnique({
    where: { id },
    include: { sources: true, progress: { where: { userId } } },
  });
  if (!row) return null;

  const [twins, siblings] = await Promise.all([
    bankTwins(userId),
    listContent(userId, row.section, isReading(row.contentType) ? "concepts" : "questions"),
  ]);
  const at = siblings.findIndex((x) => x.id === id);

  const relatedIds = parseArr(row.relatedIds);
  const related = relatedIds.length
    ? await prisma.deepDiveContent.findMany({
        where: { AND: [CURRENT_CONTENT, { id: { in: relatedIds } }] },
        select: { id: true, title: true, contentType: true, section: true, difficulty: true },
      })
    : [];

  // Everything that points back at this item, so a concept lists its questions
  // even when only the question declared the link.
  const inbound = await prisma.deepDiveContent.findMany({
    where: { relatedIds: { contains: `"${id}"` }, AND: [CURRENT_CONTENT, { id: { not: id } }] },
    select: { id: true, title: true, contentType: true, section: true, difficulty: true },
    take: 40,
  });

  const seen = new Set(related.map((r) => r.id));
  for (const r of inbound) if (!seen.has(r.id)) related.push(r);

  return {
    ...row,
    tags: parseArr(row.tags),
    commonMistakes: parseArr(row.commonMistakes),
    followUps: parseArr(row.followUps),
    code: parseCode(row.codeBlocks),
    related: related.map((r) => ({
      ...r,
      href: twins.has(r.id) ? `/question/${twins.get(r.id)!.questionId}` : `/library/content/${r.id}`,
    })),
    progress: row.progress[0] ?? null,
    questionId: twins.get(id)?.questionId ?? null,
    next: siblings[at + 1] ?? null,
    section: row.section,
    sectionDef: SECTION_BY_SLUG[row.section],
  };
}

/** Search the library. `inBank` marks questions the practice bank also holds. */
export async function searchDeepDive(userId: string, term: string) {
  if (!term.trim()) return [];
  const [rows, twins] = await Promise.all([
    prisma.deepDiveContent.findMany({
      where: CURRENT_CONTENT,
      select: {
        id: true,
        title: true,
        section: true,
        contentType: true,
        category: true,
        difficulty: true,
        question: true,
        explanation: true,
        tags: true,
      },
    }),
    bankTwins(userId),
  ]);

  return searchAll(
    rows.map((r) => ({
      ...r,
      body: `${r.question ?? ""} ${r.explanation ?? ""}`,
      extra: `${r.category} ${r.tags}`,
    })),
    term,
  ).map((r) => ({
    id: r.id,
    title: r.title,
    sectionName: SECTION_BY_SLUG[r.section]?.name ?? r.section,
    contentType: r.contentType,
    category: r.category,
    difficulty: r.difficulty,
    inBank: twins.has(r.id),
  }));
}

/** Everything the user has bookmarked, across sections. */
export async function bookmarks(userId: string) {
  const rows = await prisma.deepDiveProgress.findMany({
    where: { userId, bookmarked: true },
    include: { content: true },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });
  return rows.map((r) => ({
    id: r.contentId,
    title: r.content.title,
    section: r.content.section,
    sectionName: SECTION_BY_SLUG[r.content.section]?.name ?? r.content.section,
    contentType: r.content.contentType,
    difficulty: r.content.difficulty,
    status: r.status as ProgressStatus,
  }));
}

/** Everything the Library page shows: topics by area, and where you left off. */
export async function libraryOverview(userId: string) {
  const domains: Domain[] = ["DATA", "PRODUCT", "CONSULTING"];
  const [sections, saved, recent] = await Promise.all([
    sectionSummaries(userId),
    prisma.deepDiveProgress.count({ where: { userId, bookmarked: true } }),
    prisma.deepDiveProgress.findFirst({
      where: { userId, status: { not: "NOT_STARTED" } },
      select: { content: { select: { section: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return {
    byDomain: domains.map((domain) => ({
      domain,
      sections: sections.filter((s) => s.domain === domain && s.total > 0),
    })),
    saved,
    lastTopic: recent ? (sections.find((s) => s.slug === recent.content.section) ?? null) : null,
  };
}
