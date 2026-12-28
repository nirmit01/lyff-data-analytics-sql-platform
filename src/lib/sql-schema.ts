/**
 * Turn the practice DDL into something browsable.
 *
 * The raw CREATE TABLE script is what the database needs, not what a person
 * writing a query needs: they want table names and column names, quickly.
 * Parsing the real DDL means this list cannot drift from the database.
 */

export type SchemaTable = { name: string; columns: { name: string; type: string }[] };

/** Splits on commas that are not inside parentheses, so NUMERIC(10,2) survives. */
function splitColumns(body: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(current);
      current = "";
    } else current += ch;
  }
  out.push(current);
  return out.map((s) => s.trim()).filter(Boolean);
}

export function parseSchema(ddl: string): SchemaTable[] {
  const tables: SchemaTable[] = [];
  const statement = /CREATE TABLE\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi;
  for (const match of ddl.matchAll(statement)) {
    const columns = splitColumns(match[2])
      // Table-level constraints are not columns.
      .filter((c) => !/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)\b/i.test(c))
      .map((c) => {
        const [name, type = ""] = c.split(/\s+/);
        return { name, type: type.replace(/\(.*$/, "").toLowerCase() };
      });
    tables.push({ name: match[1], columns });
  }
  return tables;
}
