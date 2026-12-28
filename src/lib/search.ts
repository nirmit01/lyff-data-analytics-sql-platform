/**
 * Text matching for search.
 *
 * Done here rather than with the database's `contains`: SQLite ignores case and
 * Postgres does not, so "sql" found everything locally and nothing in
 * production. The whole bank is about a thousand short rows, so matching in
 * memory is cheap and behaves the same everywhere.
 */
export type Searchable = { title: string; body?: string | null; extra?: string | null };

const norm = (s: string | null | undefined) => (s ?? "").toLowerCase();

/** Every word must appear somewhere; title matches come before body matches. */
export function searchRank(item: Searchable, query: string): number {
  const phrase = norm(query).trim();
  const words = phrase.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  const title = norm(item.title);
  const rest = `${norm(item.extra)} ${norm(item.body)}`;
  if (!words.every((w) => title.includes(w) || rest.includes(w))) return 0;

  if (title === phrase) return 5;
  if (title.startsWith(phrase)) return 4;
  if (title.includes(phrase)) return 3;
  if (words.every((w) => title.includes(w))) return 2;
  return 1;
}

export function searchAll<T extends Searchable>(items: T[], query: string): T[] {
  return items
    .map((item) => ({ item, rank: searchRank(item, query) }))
    .filter((r) => r.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map((r) => r.item);
}
