import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { hashSecret } from "./crypto";
import { classScope, isId, listClasses, type Staff } from "./staff";
import { average, ATTENTION, mastery, topicAlert, type Evidence } from "@/lib/mastery";
import { nepalDay, toBs } from "@/lib/dates";
import type { StudentRow } from "@/lib/csv";

type Named = { nameEn: string; nameNe: string };
export type TopicInfo = Named & { id: string; subject: Named & { key: string } };
const DAY = 86_400_000;

/** Students this member of staff may see, optionally in one class. Null when the class is not theirs. */
async function roster(staff: Staff, classId?: string) {
  const scope = classScope(staff);
  if (!scope || (classId !== undefined && !isId(classId))) return null;
  const where = classId ? { ...scope, id: classId } : scope;
  if (classId && !(await db.classSection.findFirst({ where, select: { id: true } }))) return null;
  const rows = await db.enrollment.findMany({
    where: { schoolId: staff.schoolId!, class: where, student: { active: true } },
    include: { student: { select: { id: true, name: true, code: true, avatar: true } }, class: { select: { id: true, grade: true, section: true } } },
    orderBy: [{ class: { grade: "asc" } }, { class: { section: "asc" } }, { student: { code: "asc" } }],
  });
  return rows.map((r) => ({ ...r.student, class: r.class }));
}
export type RosterStudent = NonNullable<Awaited<ReturnType<typeof roster>>>[number];

type Row = { studentId: string; topicId: string } & Evidence;
/** Latest answer to each question (for mastery) and every answer of the last 30 days (for trends and alerts). */
async function evidence(schoolId: string, ids: string[], now: Date) {
  if (!ids.length) return { latest: [] as Row[], recent: [] as Row[], topics: new Map<string, TopicInfo>() };
  const [latest, recent] = await Promise.all([
    db.$queryRaw<Row[]>`
      SELECT DISTINCT ON (a."studentId", a."questionId") a."studentId", a."questionId", a."correct", a."hints", a."difficulty", a."answeredAt" AS "at", o."topicId"
      FROM "Attempt" a JOIN "Objective" o ON o."id" = a."objectiveId"
      WHERE a."schoolId" = ${schoolId}::uuid AND a."studentId" = ANY(${ids}::uuid[])
      ORDER BY a."studentId", a."questionId", a."answeredAt" DESC`,
    db.$queryRaw<Row[]>`
      SELECT a."studentId", a."questionId", a."correct", a."hints", a."difficulty", a."answeredAt" AS "at", o."topicId"
      FROM "Attempt" a JOIN "Objective" o ON o."id" = a."objectiveId"
      WHERE a."schoolId" = ${schoolId}::uuid AND a."studentId" = ANY(${ids}::uuid[]) AND a."answeredAt" > ${new Date(+now - 30 * DAY)}`,
  ]);
  const found = await db.topic.findMany({ where: { id: { in: [...new Set(latest.map((r) => r.topicId))] } }, include: { unit: { include: { subject: true } } }, orderBy: [{ unit: { subject: { position: "asc" } } }, { unit: { position: "asc" } }, { position: "asc" }] });
  const topics = new Map<string, TopicInfo>(found.map((t) => [t.id, { id: t.id, nameEn: t.nameEn, nameNe: t.nameNe, subject: { key: t.unit.subject.key, nameEn: t.unit.subject.nameEn, nameNe: t.unit.subject.nameNe } }]));
  return { latest, recent, topics };
}
const group = <T,>(rows: T[], key: (r: T) => string) => { const m = new Map<string, T[]>(); for (const r of rows) { const k = key(r); const l = m.get(k); if (l) l.push(r); else m.set(k, [r]); } return m; };

/** Mastery for every student and topic with evidence, in a class. */
export async function heatmap(staff: Staff, classId?: string, now = new Date()) {
  const students = await roster(staff, classId);
  if (!students) return null;
  const e = await evidence(staff.schoolId!, students.map((s) => s.id), now);
  const cells = new Map([...group(e.latest, (r) => `${r.studentId}/${r.topicId}`)].map(([k, rows]) => [k, mastery(rows)]));
  return { students, topics: [...e.topics.values()], cell: (s: string, t: string) => cells.get(`${s}/${t}`) ?? null, evidence: e };
}

export async function attentionQueue(staff: Staff, classId?: string, now = new Date(), ready?: NonNullable<Awaited<ReturnType<typeof heatmap>>>) {
  const h = ready ?? (await heatmap(staff, classId, now));
  if (!h) return null;
  const ids = h.students.map((s) => s.id);
  const [followUps, nextSteps, played] = await Promise.all([
    db.followUp.findMany({ where: { schoolId: staff.schoolId!, studentId: { in: ids } }, orderBy: { createdAt: "desc" }, include: { staff: { select: { name: true } } } }),
    db.topic.findMany({
      where: { id: { in: h.topics.map((t) => t.id) } },
      select: { id: true, prerequisites: { select: { nameEn: true, nameNe: true } }, activities: { where: { status: "PUBLISHED" }, orderBy: { position: "asc" }, take: 1, select: { id: true, nameEn: true, nameNe: true } } },
    }),
    db.attempt.groupBy({ by: ["studentId"], where: { schoolId: staff.schoolId!, studentId: { in: ids } }, _max: { answeredAt: true } }),
  ]);
  const about = group(followUps, (f) => `${f.studentId}/${f.topicId ?? ""}`);
  const after = (key: string) => about.get(key)?.find((f) => f.kind === "RESOLVED")?.createdAt ?? new Date(0);
  const notes = (key: string) => (about.get(key) ?? []).filter((f) => f.kind === "NOTE" && f.createdAt > after(key)).map((f) => ({ note: f.note!, by: f.staff.name, at: f.createdAt }));
  const student = new Map(h.students.map((s) => [s.id, s]));
  const items = [];
  for (const [key, rows] of group(h.evidence.recent, (r) => `${r.studentId}/${r.topicId}`)) {
    const since = rows.filter((r) => r.at > after(key));
    const { studentId, topicId } = rows[0]!;
    const m = h.cell(studentId, topicId)!, alert = topicAlert(since, m), step = nextSteps.find((t) => t.id === topicId);
    if (alert) items.push({ kind: "topic" as const, key, student: student.get(studentId)!, topic: h.evidence.topics.get(topicId)!, ...alert, score: m.score, activity: step?.activities[0] ?? null, before: step?.prerequisites[0] ?? null, notes: notes(key) });
  }
  for (const s of h.students) {
    // Only children who have started: before the first game there is nothing to compare with.
    const last = played.find((p) => p.studentId === s.id)?._max.answeredAt, key = `${s.id}/`;
    const since = last && new Date(Math.max(+last, +after(key)));
    if (last && +now - +since! > ATTENTION.quietDays * DAY) items.push({ kind: "quiet" as const, key, student: s, last, days: Math.floor((+now - +last) / DAY), priority: 1, notes: notes(key) });
  }
  return items.sort((a, b) => b.priority - a.priority || a.student.name.localeCompare(b.student.name));
}
export type AttentionItem = NonNullable<Awaited<ReturnType<typeof attentionQueue>>>[number];

export async function dashboard(staff: Staff, classId?: string, now = new Date()) {
  const h = await heatmap(staff, classId, now);
  if (!h) return null;
  const ids = h.students.map((s) => s.id), today = nepalDay(now);
  const sunday = today - ((today + 4) % 7); // day 0 (1 Jan 1970) was a Thursday
  const [queue, runs, stars] = await Promise.all([
    attentionQueue(staff, classId, now, h),
    db.missionRun.findMany({ where: { schoolId: staff.schoolId!, studentId: { in: ids }, completedAt: { not: null } }, orderBy: { completedAt: "desc" }, take: 5, include: { student: { select: { id: true, name: true, avatar: true } }, activity: { select: { nameEn: true, nameNe: true, topic: { select: { unit: { select: { subject: { select: { key: true } } } } } } } } } }),
    db.missionRun.aggregate({ where: { schoolId: staff.schoolId!, studentId: { in: ids }, completedAt: { gte: new Date(sunday * DAY - (5 * 60 + 45) * 60_000) } }, _sum: { stars: true }, _count: true }),
  ]);
  const byDay = group(h.evidence.recent, (r) => String(nepalDay(r.at)));
  const share = (day: number) => { const rows = byDay.get(String(day)); return rows ? { value: rows.filter((r) => r.correct).length / rows.length, answers: rows.length } : null; };
  const topicScores = (key?: string) => average(h.students.flatMap((s) => h.topics.filter((t) => !key || t.subject.key === key).map((t) => h.cell(s.id, t.id)?.score ?? null)));
  const subjects = [...new Map(h.topics.map((t) => [t.subject.key, t.subject])).values()];
  return {
    students: h.students.length, activeToday: new Set(h.evidence.recent.filter((r) => nepalDay(r.at) === today).map((r) => r.studentId)).size,
    mastery: topicScores(), queue: queue!, needSupport: new Set(queue!.map((q) => q.student.id)).size,
    week: Array.from({ length: 7 }, (_, i) => ({ thisWeek: sunday + i <= today ? share(sunday + i) : null, lastWeek: share(sunday + i - 7) })),
    subjects: subjects.map((s) => ({ ...s, score: topicScores(s.key) })),
    recent: runs.map((r) => ({ id: r.id, student: r.student, activity: { nameEn: r.activity.nameEn, nameNe: r.activity.nameNe }, subjectKey: r.activity.topic.unit.subject.key, stars: r.stars, at: r.completedAt! })),
    stars: stars._sum.stars ?? 0, missions: stars._count,
  };
}

export async function findStudents(staff: Staff, query = "") {
  const all = await roster(staff), q = query.trim().toLowerCase();
  return (all ?? []).filter((s) => !q || s.name.toLowerCase().includes(q) || s.code.toLowerCase() === q);
}
/** The student, if this member of staff may act for them. Every write goes through this. */
export async function reach(staff: Staff, studentId: string) {
  return isId(studentId) ? ((await roster(staff))?.find((s) => s.id === studentId) ?? null) : null;
}
const log = (staff: Staff, action: string, targetId: string, detail?: object) => db.auditLog.create({ data: { schoolId: staff.schoolId, staffId: staff.id, action, targetId, detail } });

// ---------- follow-ups and assignments ----------

export async function followUp(staff: Staff, input: { studentId: string; topicId: string | null; kind: "NOTE" | "RESOLVED"; note?: string }) {
  if (!(await reach(staff, input.studentId))) return false;
  if (input.topicId && !(await db.topic.findUnique({ where: { id: input.topicId } }))) return false;
  if (input.kind === "NOTE" && !input.note?.trim()) return false;
  await db.followUp.create({ data: { schoolId: staff.schoolId!, staffId: staff.id, studentId: input.studentId, topicId: input.topicId, kind: input.kind, note: input.note?.trim() || null } });
  return true;
}

export async function activitiesFor(staff: Staff) {
  const grades = [...new Set((await listClasses(staff)).map((c) => c.grade))];
  return db.activity.findMany({
    where: { status: "PUBLISHED", template: { in: ["QUIZ", "MATCH", "ORDER"] }, topic: { status: "PUBLISHED", unit: { subject: { grade: { grade: { in: grades }, version: { isCurrent: true } } } } } },
    include: { topic: { include: { unit: { include: { subject: { include: { grade: true } } } } } }, _count: { select: { questions: true } } },
    orderBy: [{ topic: { unit: { subject: { grade: { grade: "asc" } } } } }, { topic: { unit: { subject: { position: "asc" } } } }, { topic: { unit: { position: "asc" } } }, { position: "asc" }],
  });
}
/** Puts an activity at the top of students' missions. Skips other classes, and anyone who already has it waiting. */
export async function assign(staff: Staff, activityId: string, studentIds: string[]) {
  const activity = (await activitiesFor(staff)).find((a) => a.id === activityId);
  if (!activity) return null;
  const grade = activity.topic.unit.subject.grade.grade;
  const students = ((await roster(staff)) ?? []).filter((s) => studentIds.includes(s.id) && s.class.grade === grade).map((s) => s.id);
  const waiting = new Set((await db.assignment.findMany({ where: { activityId, studentId: { in: students }, doneAt: null } })).map((a) => a.studentId));
  const fresh = students.filter((id) => !waiting.has(id));
  await db.assignment.createMany({ data: fresh.map((studentId) => ({ schoolId: staff.schoolId!, staffId: staff.id, studentId, activityId })) });
  return fresh.length;
}

// ---------- official marks ----------

export const markSchema = z.object({
  classId: z.uuid(), term: z.number().int().min(1).max(4), subjectKey: z.string().max(20), kind: z.enum(["HANDWRITING", "ORAL", "PRACTICAL", "WRITTEN"]),
  title: z.string().trim().min(1).max(80), outOf: z.number().int().min(1).max(1000),
  scores: z.array(z.object({ studentId: z.uuid(), score: z.number().min(0).max(1000).multipleOf(0.01) })).min(1).max(100),
}).refine((m) => m.scores.every((s) => s.score <= m.outOf));

const currentYear = (schoolId: string) => db.academicYear.findFirst({ where: { schoolId, isCurrent: true } });

export async function subjectsOf(grade: number) {
  return db.subject.findMany({ where: { grade: { grade, version: { isCurrent: true } } }, orderBy: { position: "asc" }, select: { key: true, nameEn: true, nameNe: true } });
}
export async function addMarks(staff: Staff, input: z.infer<typeof markSchema>) {
  const students = await roster(staff, input.classId), year = staff.schoolId ? await currentYear(staff.schoolId) : null;
  if (!students?.length || !year || !(await subjectsOf(students[0]!.class.grade)).some((s) => s.key === input.subjectKey)) return null;
  const mine = input.scores.filter((s) => students.some((x) => x.id === s.studentId));
  const { term, subjectKey, kind, title, outOf } = input;
  await db.mark.createMany({ data: mine.map((s) => ({ schoolId: staff.schoolId!, staffId: staff.id, studentId: s.studentId, bsYear: year.bsYear, term, subjectKey, kind, title, outOf, score: s.score })) });
  return mine.length;
}
export async function listMarks(staff: Staff, by: { classId: string } | { studentId: string }) {
  const students = "classId" in by ? await roster(staff, by.classId) : [await reach(staff, by.studentId)].filter((s) => s !== null);
  if (!students?.length) return [];
  const year = await currentYear(staff.schoolId!);
  const rows = await db.mark.findMany({
    where: { schoolId: staff.schoolId!, studentId: { in: students.map((s) => s.id) }, bsYear: year?.bsYear ?? toBs(new Date()).year },
    include: { changes: { orderBy: { at: "desc" } } }, orderBy: [{ term: "desc" }, { createdAt: "desc" }],
  });
  return rows.map((m) => ({ id: m.id, student: students.find((s) => s.id === m.studentId)!, term: m.term, subjectKey: m.subjectKey, kind: m.kind, title: m.title, score: Number(m.score), outOf: m.outOf, approvedAt: m.approvedAt, changes: m.changes.map((c) => ({ from: Number(c.oldScore), to: Number(c.newScore), reason: c.reason, at: c.at })) }));
}
export async function approveMarks(staff: Staff, ids: string[]) {
  const students = ((await roster(staff)) ?? []).map((s) => s.id);
  const r = await db.mark.updateManyAndReturn({ where: { id: { in: ids }, schoolId: staff.schoolId ?? undefined, studentId: { in: students }, approvedAt: null }, data: { approvedAt: new Date() }, select: { id: true } });
  await Promise.all(r.map((m) => log(staff, "mark.approved", m.id)));
  return r.length;
}
/** Changes a mark and keeps the old score with the reason. An approved mark must be approved again. */
export async function changeMark(staff: Staff, id: string, score: number, reason: string) {
  if (!isId(id) || !reason.trim()) return false;
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "Mark" WHERE "id" = ${id}::uuid FOR UPDATE`;
    const mark = await tx.mark.findFirst({ where: { id, schoolId: staff.schoolId ?? undefined } });
    if (!mark || score < 0 || score > mark.outOf || !(await reach(staff, mark.studentId))) return false;
    await tx.markChange.create({ data: { markId: id, staffId: staff.id, oldScore: mark.score, newScore: score, reason: reason.trim() } });
    await tx.mark.update({ where: { id }, data: { score, approvedAt: null } });
    await tx.auditLog.create({ data: { schoolId: staff.schoolId, staffId: staff.id, action: "mark.changed", targetId: id, detail: { from: Number(mark.score), to: score } } });
    return true;
  });
}

// ---------- adding students ----------

export async function importStudents(staff: Staff, classId: string, rows: StudentRow[]): Promise<{ added: number } | { taken: string[] } | null> {
  const scope = classScope(staff);
  if (!scope || !isId(classId) || !rows.length || rows.length > 200) return null;
  const cls = await db.classSection.findFirst({ where: { ...scope, id: classId } });
  if (!cls) return null;
  const schoolId = staff.schoolId!, noPin = await hashSecret(randomBytes(24).toString("hex")); // cannot sign in until a card is made
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "School" WHERE "id" = ${schoolId}::uuid FOR UPDATE`; // one import at a time per school
    const used = new Set((await tx.student.findMany({ where: { schoolId }, select: { code: true } })).map((s) => s.code));
    const taken = rows.flatMap((r) => (r.code && used.has(r.code) ? [r.code] : []));
    if (taken.length) return { taken };
    for (const r of rows) if (r.code) used.add(r.code);
    let n = 1;
    for (const r of rows) {
      let code = r.code;
      while (!code) { const next = `${cls.grade}${String(n++).padStart(2, "0")}`; if (!used.has(next)) { used.add(next); code = next; } }
      await tx.student.create({ data: { schoolId, code, name: r.name, pinHash: noPin, avatar: ["panda", "rhino", "danphe", "yak", "tiger", "elephant"][used.size % 6]!, enrollments: { create: { classId } } } });
    }
    await tx.auditLog.create({ data: { schoolId, staffId: staff.id, action: "students.imported", targetId: classId, detail: { count: rows.length } } });
    return { added: rows.length };
  }, { timeout: 30_000 });
}
