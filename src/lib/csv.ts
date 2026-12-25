/** Reads CSV text with quoted fields, either line ending, and the mark Excel adds at the start. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"' && cell === "") quoted = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(cell.trim()); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  row.push(cell.trim()); rows.push(row);
  return rows.filter((r) => r.some(Boolean));
}
/** Writes CSV that opens correctly in Excel with Nepali text, and cannot smuggle in a formula. */
export function toCsv(rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    let s = v === null ? "" : String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export type StudentRow = { name: string; code: string | null };
export type RowError = { line: number; problem: "name" | "code" | "repeat" };
/** Columns: name, then an optional student ID. A heading row is allowed. */
export function readStudents(text: string): { students: StudentRow[]; errors: RowError[] } {
  const rows = parseCsv(text);
  const heading = rows[0] && /^(name|student name|नाम|विद्यार्थीको नाम)$/i.test(rows[0][0]!) ? 1 : 0;
  const students: StudentRow[] = [], errors: RowError[] = [], seen = new Set<string>();
  rows.slice(heading).forEach(([name = "", rawCode = ""], i) => {
    const line = i + 1 + heading, code = rawCode.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d))).toUpperCase();
    if (!name || name.length > 80) errors.push({ line, problem: "name" });
    else if (code && !/^[A-Z0-9-]{1,20}$/.test(code)) errors.push({ line, problem: "code" });
    else if (code && seen.has(code)) errors.push({ line, problem: "repeat" });
    else students.push({ name, code: code || null });
    if (code) seen.add(code);
  });
  return { students, errors };
}
