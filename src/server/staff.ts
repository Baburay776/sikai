import { z } from "zod";
import { db } from "./db";
import { hashSecret, newPin, newToken, sha256 } from "./crypto";
import { nepalDay } from "@/lib/dates";

export type Staff = { id: string; schoolId: string | null; role: "TEACHER" | "SCHOOL_ADMIN" | "SUPER_ADMIN" };
export const isId = (s: string) => z.uuid().safeParse(s).success;

/**
 * The classes a member of staff may see. Every query about children starts here.
 * Platform staff (SUPER_ADMIN) get none: they do not need children's records.
 */
export function classScope(staff: Staff) {
  if (!staff.schoolId || staff.role === "SUPER_ADMIN") return null;
  const own = { schoolId: staff.schoolId, academicYear: { isCurrent: true } };
  return staff.role === "SCHOOL_ADMIN" ? own : { ...own, teachers: { some: { teacherId: staff.id } } };
}

export async function listClasses(staff: Staff) {
  const scope = classScope(staff);
  if (!scope) return [];
  return db.classSection.findMany({
    where: scope, orderBy: [{ grade: "asc" }, { section: "asc" }],
    include: { teachers: { include: { teacher: { select: { name: true } } } }, _count: { select: { enrollments: { where: { student: { active: true } } } } } },
  });
}

export async function classDetail(staff: Staff, classId: string) {
  const scope = classScope(staff);
  if (!scope || !isId(classId)) return null;
  const cls = await db.classSection.findFirst({
    where: { ...scope, id: classId },
    include: { school: true, enrollments: { where: { student: { active: true } }, include: { student: true }, orderBy: { student: { code: "asc" } } } },
  });
  if (!cls) return null;
  const where = { schoolId: cls.schoolId, studentId: { in: cls.enrollments.map((e) => e.studentId) } };
  const [answers, runs] = await Promise.all([
    db.attempt.groupBy({ by: ["studentId", "correct"], where, _count: true, _max: { answeredAt: true } }),
    db.missionRun.groupBy({ by: ["studentId"], where: { ...where, completedAt: { not: null } }, _count: true }),
  ]);
  return {
    id: cls.id, grade: cls.grade, section: cls.section, school: { code: cls.school.code, nameEn: cls.school.nameEn, nameNe: cls.school.nameNe },
    students: cls.enrollments.map(({ student: s }) => {
      const own = answers.filter((a) => a.studentId === s.id);
      const last = own.map((a) => +a._max.answeredAt!);
      return {
        id: s.id, code: s.code, name: s.name, avatar: s.avatar,
        answered: own.reduce((n, a) => n + a._count, 0), right: own.find((a) => a.correct)?._count ?? 0,
        missions: runs.find((r) => r.studentId === s.id)?._count ?? 0, lastActive: last.length ? new Date(Math.max(...last)) : null,
      };
    }),
  };
}

export async function studentEvidence(staff: Staff, studentId: string, take = 50) {
  const scope = classScope(staff);
  if (!scope || !isId(studentId)) return null;
  const student = await db.student.findFirst({
    where: { id: studentId, schoolId: staff.schoolId!, enrollments: { some: { class: scope } } },
    include: { enrollments: { where: { class: scope }, include: { class: true } } },
  });
  if (!student) return null;
  const attempts = await db.attempt.findMany({
    where: { studentId, schoolId: staff.schoolId! }, orderBy: { answeredAt: "desc" },
    include: { question: true, objective: { include: { topic: { include: { unit: { include: { subject: true } } } } } } },
  });
  const topics = new Map<string, { id: string; nameEn: string; nameNe: string; subject: { key: string; nameEn: string; nameNe: string }; answered: number; right: number }>();
  for (const a of attempts) {
    const t = a.objective.topic;
    const row = topics.get(t.id) ?? { id: t.id, nameEn: t.nameEn, nameNe: t.nameNe, subject: t.unit.subject, answered: 0, right: 0 };
    row.answered++;
    if (a.correct) row.right++;
    topics.set(t.id, row);
  }
  return {
    student: { id: student.id, name: student.name, code: student.code, avatar: student.avatar }, class: student.enrollments[0]!.class,
    total: attempts.length, topics: [...topics.values()], attempts: attempts.slice(0, take),
  };
}

/** New PIN and QR for each chosen student. The secrets are returned once and stored only as hashes. */
export async function issueCards(staff: Staff, classId: string, studentIds: string[]) {
  const cls = await classDetail(staff, classId);
  if (!cls) return null;
  const chosen = cls.students.filter((s) => studentIds.includes(s.id));
  const cards = await Promise.all(chosen.map(async (s) => {
    const pin = newPin(), token = newToken();
    return { id: s.id, name: s.name, code: s.code, avatar: s.avatar, pin, token, pinHash: await hashSecret(pin), cardHash: sha256(token) };
  }));
  await db.$transaction([
    ...cards.map((c) => db.student.update({ where: { id: c.id, schoolId: staff.schoolId! }, data: { pinHash: c.pinHash, cardHash: c.cardHash } })),
    db.session.deleteMany({ where: { studentId: { in: cards.map((c) => c.id) } } }),
    db.loginThrottle.deleteMany({ where: { key: { in: cards.map((c) => `student:${sha256(`${cls.school.code}/${c.code}`)}`) } } }),
    ...cards.map((c) => db.auditLog.create({ data: { schoolId: staff.schoolId, staffId: staff.id, action: "student.card_issued", targetId: c.id } })),
  ]);
  return cards.map(({ pinHash: _p, cardHash: _c, ...card }) => card);
}

export async function schoolOverview(staff: Staff, now = new Date()) {
  if (staff.role !== "SCHOOL_ADMIN" || !staff.schoolId) return null;
  const schoolId = staff.schoolId;
  const dayStart = new Date(nepalDay(now) * 86_400_000 - (5 * 60 + 45) * 60_000);
  const [classes, teachers, students, year, today] = await Promise.all([
    listClasses(staff),
    db.staff.findMany({ where: { schoolId, role: "TEACHER", active: true }, orderBy: { name: "asc" }, include: { classes: { where: { class: { academicYear: { isCurrent: true } } }, include: { class: true } } } }),
    db.student.count({ where: { schoolId, active: true } }),
    db.academicYear.findFirst({ where: { schoolId, isCurrent: true } }),
    db.attempt.findMany({ where: { schoolId, answeredAt: { gte: dayStart } }, distinct: ["studentId"], select: { studentId: true } }),
  ]);
  return { classes, teachers, students, year, activeToday: today.length };
}

/** Counts only; no child can be identified. */
export async function platformOverview(staff: Staff) {
  if (staff.role !== "SUPER_ADMIN") return null;
  const [schools, subjects] = await Promise.all([
    db.school.findMany({ orderBy: { code: "asc" }, include: { _count: { select: { students: true, classes: true, staff: true } } } }),
    db.subject.findMany({
      where: { grade: { version: { isCurrent: true } } }, orderBy: [{ grade: { grade: "asc" } }, { position: "asc" }],
      include: { grade: true, units: { include: { topics: { include: { objectives: { include: { questions: { select: { status: true, needsReview: true } } } } } } } } },
    }),
  ]);
  return {
    schools,
    content: subjects.map((s) => {
      const topics = s.units.flatMap((u) => u.topics);
      const qs = topics.flatMap((t) => t.objectives.flatMap((o) => o.questions));
      return { id: s.id, key: s.key, grade: s.grade.grade, nameEn: s.nameEn, nameNe: s.nameNe, topics: topics.length,
        published: qs.filter((q) => q.status === "PUBLISHED").length, needsReview: qs.filter((q) => q.needsReview).length };
    }),
  };
}
