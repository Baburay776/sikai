import { toCsv } from "@/lib/csv";
import { pick } from "@/lib/i18n";
import { heatmap, listMarks, subjectsOf } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
export async function GET(request: Request) {
  const [staff, { lang, t }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT()]);
  const q = new URL(request.url).searchParams, classId = q.get("class") ?? "", kind = q.get("kind") === "marks" ? "marks" : "progress";
  const map = await heatmap(staff, classId);
  if (!map) return new Response("Not found", { status: 404 });
  let rows: (string | number | null)[][];
  if (kind === "progress") rows = [[t("studentId"), t("name"), ...map.topics.map((x) => `${pick(x.subject, lang)}: ${pick(x, lang)} (%)`)], ...map.students.map((s) => [s.code, s.name, ...map.topics.map((x) => { const m = map.cell(s.id, x.id); return m?.score == null ? null : Math.round(m.score * 100); })])];
  else {
    const [marks, subjects] = await Promise.all([listMarks(staff, { classId }), map.students[0] ? subjectsOf(map.students[0].class.grade) : []]);
    rows = [(["studentId", "name", "term", "subject", "kind", "titleField", "score", "outOf", "status"] as const).map((k) => t(k)), ...marks.map((m) => { const s = subjects.find((x) => x.key === m.subjectKey); return [m.student.code, m.student.name, m.term, s ? pick(s, lang) : m.subjectKey, t(m.kind), m.title, m.score, m.outOf, t(m.approvedAt ? "approved" : "draft")]; })];
  }
  return new Response(toCsv(rows), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="sikai-${kind}.csv"`, "cache-control": "no-store" } });
}
