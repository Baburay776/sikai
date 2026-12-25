import { z } from "zod";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { isCorrect, responseSchema } from "@/lib/grading";
import { isPlayable, lessonSchema, payloadSchema } from "@/lib/content-schema";
import { badges, bestStreak, starsFor, streak } from "@/lib/rewards";
import { pickMissions } from "@/lib/missions";
import { nepalDay } from "@/lib/dates";
import { mastery } from "@/lib/mastery";

type Who = { id: string; schoolId: string };
const PLAYABLE = ["QUIZ", "MATCH", "ORDER"] as const;

export async function gradeOf(student: Who): Promise<number | null> {
  const e = await db.enrollment.findFirst({
    where: { studentId: student.id, schoolId: student.schoolId, class: { academicYear: { isCurrent: true } } },
    include: { class: true },
  });
  return e?.class.grade ?? null;
}

/** Published activities a child in this class may open. Everything student-facing goes through this filter. */
const visible = (grade: number) => ({
  status: "PUBLISHED" as const,
  template: { in: [...PLAYABLE] },
  questions: { some: { question: { status: "PUBLISHED" as const } } },
  topic: { status: "PUBLISHED" as const, unit: { subject: { grade: { grade, version: { isCurrent: true } } } } },
});

export async function overview(student: Who, now = new Date()) {
  const grade = await gradeOf(student);
  const [activities, runs, assigned, evidence] = await Promise.all([
    grade === null ? [] : db.activity.findMany({
      where: visible(grade),
      include: { topic: { include: { unit: { include: { subject: true } } } }, _count: { select: { questions: { where: { question: { status: "PUBLISHED" } } } } } },
      orderBy: [{ topic: { unit: { subject: { position: "asc" } } } }, { topic: { unit: { position: "asc" } } }, { topic: { position: "asc" } }, { position: "asc" }],
    }),
    db.missionRun.findMany({ where: { studentId: student.id, schoolId: student.schoolId }, orderBy: { startedAt: "desc" } }),
    db.assignment.findMany({ where: { studentId: student.id, schoolId: student.schoolId }, orderBy: { createdAt: "asc" } }),
    db.attempt.findMany({
      where: { studentId: student.id, schoolId: student.schoolId }, orderBy: { answeredAt: "desc" }, take: 400,
      select: { questionId: true, correct: true, hints: true, difficulty: true, answeredAt: true, objective: { select: { topicId: true } } },
    }),
  ]);
  const today = nepalDay(now);
  const list = activities.map((a) => {
    const mine = runs.filter((r) => r.activityId === a.id);
    const days = mine.filter((r) => r.completedAt).map((r) => nepalDay(r.completedAt!));
    const s = a.topic.unit.subject;
    return {
      id: a.id, template: a.template, nameEn: a.nameEn, nameNe: a.nameNe, questions: a._count.questions,
      topic: { id: a.topic.id, nameEn: a.topic.nameEn, nameNe: a.topic.nameNe },
      subjectKey: s.key, subject: { key: s.key, nameEn: s.nameEn, nameNe: s.nameNe },
      stars: Math.max(0, ...mine.map((r) => r.stars)),
      firstDoneDay: days.length ? Math.min(...days) : null, lastDoneDay: days.length ? Math.max(...days) : null,
      doneToday: days.includes(today),
      open: mine[0] && !mine[0].completedAt ? mine[0].startedAt : null,
    };
  });
  // Teacher's choices first (kept on the list all day once done), then one topic to revise, then new work.
  const chosen = assigned.filter((x) => !x.doneAt || nepalDay(x.doneAt) === today).flatMap((x) => list.find((a) => a.id === x.activityId) ?? []);
  const earlier = evidence.filter((e) => nepalDay(e.answeredAt) < today);
  const weakest = [...new Set(earlier.map((e) => e.objective.topicId))]
    .map((id) => ({ id, m: mastery(earlier.filter((e) => e.objective.topicId === id).map((e) => ({ ...e, at: e.answeredAt }))) }))
    .filter((x) => x.m.band === "support").sort((a, b) => a.m.score! - b.m.score!)[0];
  const revise = list.filter((a) => a.topic.id === weakest?.id && a.firstDoneDay !== null && a.firstDoneDay < today).slice(0, 1);
  const first = [...new Set([...chosen, ...revise])].slice(0, 5);
  const missions = [...first, ...pickMissions(list.filter((a) => !first.includes(a)), today, Math.max(0, 3 - first.length))]
    .map((m) => ({ ...m, why: chosen.includes(m) ? ("teacher" as const) : revise.includes(m) ? ("revise" as const) : null }));
  const started = list.filter((a) => a.open).sort((a, b) => +b.open! - +a.open!)[0];
  const subjects = [...new Map(list.map((a) => [a.subjectKey, a.subject])).values()].map((s) => {
    const own = list.filter((a) => a.subjectKey === s.key);
    return { ...s, total: own.length, done: own.filter((a) => a.lastDoneDay !== null).length };
  });
  const done = runs.filter((r) => r.completedAt);
  const days = new Set(done.map((r) => nepalDay(r.completedAt!)));
  const stars = list.reduce((n, a) => n + a.stars, 0);
  return {
    grade, activities: list, missions, subjects, stars, finished: done.length,
    next: started ?? missions.find((m) => !m.doneToday) ?? null,
    streak: streak(days, today),
    badges: badges({
      missions: done.length, stars, perfect: done.filter((r) => r.stars === 3).length, bestStreak: bestStreak(days),
      subjectsTried: subjects.filter((s) => s.done > 0).length, subjectsTotal: subjects.length,
    }),
  };
}

export async function openActivity(student: Who, activityId: string) {
  const grade = await gradeOf(student);
  if (grade === null || !z.uuid().safeParse(activityId).success) return null;
  const a = await db.activity.findFirst({
    where: { id: activityId, ...visible(grade) },
    include: {
      topic: { include: { unit: { include: { subject: true } } } },
      questions: { where: { question: { status: "PUBLISHED" } }, include: { question: true }, orderBy: { position: "asc" } },
    },
  });
  if (!a || !isPlayable(a.template)) return null;
  const last = await db.missionRun.findFirst({
    where: { studentId: student.id, schoolId: student.schoolId, activityId }, orderBy: { startedAt: "desc" },
    include: { attempts: { select: { questionId: true, correct: true } } },
  });
  return {
    id: a.id, template: a.template, nameEn: a.nameEn, nameNe: a.nameNe, subjectKey: a.topic.unit.subject.key,
    topic: { nameEn: a.topic.nameEn, nameNe: a.topic.nameNe }, lesson: lessonSchema.parse(a.topic.lesson),
    questions: a.questions.map((q) => ({ id: q.questionId, difficulty: q.question.difficulty, payload: payloadSchema.parse(q.question.payload) })),
    resume: last && !last.completedAt ? { runId: last.id, answered: last.attempts } : null,
  };
}
export type PlayActivity = NonNullable<Awaited<ReturnType<typeof openActivity>>>;

/** Everything the phone app needs to play this class's missions without internet. */
export async function offlinePack(student: Who & { name: string; avatar: string; sound: boolean; calmMotion: boolean }, now = new Date()) {
  const o = await overview(student, now);
  const opened = await Promise.all(o.activities.map((a) => openActivity(student, a.id)));
  return {
    student: { id: student.id, name: student.name, avatar: student.avatar, sound: student.sound, calmMotion: student.calmMotion, grade: o.grade },
    day: nepalDay(now), stars: o.stars,
    missions: o.missions.map((m) => ({ id: m.id, doneToday: m.doneToday })),
    activities: opened.flatMap((a, i) => (a ? [{ ...a, subject: o.activities[i]!.subject, stars: o.activities[i]!.stars }] : [])),
  };
}
export type OfflinePack = Awaited<ReturnType<typeof offlinePack>>;

export const syncSchema = z.object({
  studentId: z.uuid(), // who played; on a shared phone this may not be who is signed in
  runId: z.uuid(),
  activityId: z.uuid(),
  startedAt: z.iso.datetime(),
  finished: z.boolean(),
  attempts: z.array(z.object({
    id: z.uuid(), questionId: z.uuid(), response: responseSchema,
    timeMs: z.number().int().min(0), hints: z.number().int().min(0).max(100), retries: z.number().int().min(0).max(100),
    answeredAt: z.iso.datetime(),
  }).strict()).max(50),
}).strict();
export type SyncBody = z.infer<typeof syncSchema>;
export type SyncResult = { ok: true; completed: boolean; stars: number; right: number; total: number } | { ok: false; error: "forbidden" | "invalid" | "other-student" };

/** Stores a child's answers. Safe to repeat: the same run and attempts are stored once. */
export async function syncRun(student: Who, body: SyncBody, now = new Date()): Promise<SyncResult> {
  if (body.studentId !== student.id) return { ok: false, error: "other-student" };
  const grade = await gradeOf(student);
  const activity = await db.activity.findFirst({
    // Archived is allowed so a child is not cut off if content is retired mid-game.
    where: { id: body.activityId, status: { in: ["PUBLISHED", "ARCHIVED"] }, topic: { unit: { subject: { grade: { grade: grade ?? -1 } } } } },
    include: { questions: { include: { question: true } } },
  });
  if (!activity) return { ok: false, error: "forbidden" };
  const byId = new Map(activity.questions.map((q) => [q.questionId, q.question]));
  if (body.attempts.some((a) => !byId.has(a.questionId) || byId.get(a.questionId)!.status === "DRAFT")) return { ok: false, error: "invalid" };
  // Offline play counts on the day it happened. A device clock that is ahead, or over 30 days behind, is not believed.
  const past = (iso: string) => { const at = +new Date(iso); return at <= +now && +now - at < 30 * 86_400_000 ? new Date(at) : now; };

  const rows: Prisma.AttemptCreateManyInput[] = [];
  for (const a of body.attempts) {
    const q = byId.get(a.questionId)!;
    const payload = payloadSchema.parse(q.payload);
    if (payload.kind !== a.response.kind) return { ok: false, error: "invalid" };
    rows.push({
      id: a.id, runId: body.runId, studentId: student.id, schoolId: student.schoolId, questionId: q.id, objectiveId: q.objectiveId,
      response: a.response, correct: isCorrect(payload, a.response), timeMs: Math.min(a.timeMs, 3_600_000), hints: a.hints, retries: a.retries,
      difficulty: q.difficulty, answeredAt: past(a.answeredAt),
    });
  }
  return db.$transaction(async (tx) => {
    await tx.missionRun.createMany({
      data: [{ id: body.runId, activityId: activity.id, studentId: student.id, schoolId: student.schoolId, startedAt: past(body.startedAt) }],
      skipDuplicates: true,
    });
    await tx.$queryRaw`SELECT 1 FROM "MissionRun" WHERE "id" = ${body.runId}::uuid FOR UPDATE`;
    const run = await tx.missionRun.findUniqueOrThrow({ where: { id: body.runId } });
    if (run.studentId !== student.id || run.schoolId !== student.schoolId || run.activityId !== activity.id) return { ok: false, error: "forbidden" } as const;
    if (!run.completedAt) await tx.attempt.createMany({ data: rows, skipDuplicates: true });
    const saved = await tx.attempt.findMany({ where: { runId: run.id } });
    const right = saved.filter((a) => a.correct).length;
    if (run.completedAt) return { ok: true, completed: true, stars: run.stars, right, total: saved.length } as const;
    const answered = new Set(saved.map((a) => a.questionId));
    const whole = saved.length > 0 && activity.questions.every((q) => q.question.status !== "PUBLISHED" || answered.has(q.questionId));
    if (!body.finished || !whole) return { ok: true, completed: false, stars: 0, right, total: saved.length } as const;
    const stars = starsFor(right, saved.length), end = new Date(Math.max(+run.startedAt, ...saved.map((a) => +a.answeredAt)));
    await tx.missionRun.update({ where: { id: run.id }, data: { completedAt: end, stars } });
    await tx.assignment.updateMany({ where: { studentId: student.id, schoolId: student.schoolId, activityId: activity.id, doneAt: null }, data: { doneAt: end } });
    return { ok: true, completed: true, stars, right, total: saved.length } as const;
  });
}
