import type { PrismaClient } from "../src/generated/prisma/client";
import { hashSecret } from "../src/server/crypto";
import { topics } from "../src/content";
import { SUBJECTS } from "../src/content/dsl";
import { lessonSchema, payloadSchema } from "../src/lib/content-schema";

const TEMPLATE = { choice: "QUIZ", pairs: "MATCH", order: "ORDER" } as const;

/** Adds starter topics that are not in the database yet. Never overwrites existing content. */
export async function seedContent(db: PrismaClient) {
  const version = await db.curriculumVersion.upsert({
    where: { code: "SAMPLE-1" }, update: {},
    create: { code: "SAMPLE-1", nameEn: "SikAI starter content (sample, not CDC approved)", nameNe: "SikAI सुरुवाती सामग्री (नमुना, पाविके स्वीकृत होइन)", isCurrent: !(await db.curriculumVersion.count({ where: { isCurrent: true } })) },
  });
  let added = 0;
  const units = new Map<string, number>();
  for (const t of topics) {
    const subject = SUBJECTS[t.subject]!;
    const grade = await db.curriculumGrade.upsert({ where: { versionId_grade: { versionId: version.id, grade: t.grade } }, update: {}, create: { versionId: version.id, grade: t.grade } });
    const sub = await db.subject.upsert({
      where: { gradeId_key: { gradeId: grade.id, key: t.subject } }, update: {},
      create: { gradeId: grade.id, key: t.subject, nameEn: subject.name[0], nameNe: subject.name[1], position: subject.position },
    });
    const position = (units.get(sub.id) ?? 0) + 1;
    units.set(sub.id, position);
    if (await db.topic.findUnique({ where: { key: t.key } })) continue;
    await db.$transaction(async (tx) => {
      const unit = await tx.unit.create({ data: { subjectId: sub.id, nameEn: t.unit[0], nameNe: t.unit[1], position } });
      const topic = await tx.topic.create({
        data: {
          unitId: unit.id, key: t.key, nameEn: t.name[0], nameNe: t.name[1], position: 1, lesson: lessonSchema.parse(t.lesson), status: "PUBLISHED",
          prerequisites: { connect: (t.requires ?? []).map((key) => ({ key })) },
          objectives: { create: t.objectives.map(([textEn, textNe], i) => ({ textEn, textNe, position: i + 1 })) },
        },
        include: { objectives: true },
      });
      const objective = (i: number) => topic.objectives.find((o) => o.position === i + 1)!.id;
      for (const [ai, a] of t.activities.entries())
        await tx.activity.create({
          data: {
            topicId: topic.id, nameEn: a.name[0], nameNe: a.name[1], position: ai + 1, status: "PUBLISHED", template: TEMPLATE[a.questions[0]!.payload.kind],
            questions: { create: a.questions.map((q, qi) => ({
              position: qi + 1,
              question: { create: { key: `${t.key}/${ai + 1}/${qi + 1}`, objectiveId: objective(q.objective), payload: payloadSchema.parse(q.payload), difficulty: q.difficulty, status: "PUBLISHED" } },
            })) },
          },
        });
    }, { timeout: 30_000 });
    added++;
  }
  return added;
}

export const DEMO_PASSWORD = "sikai-demo-only";
export const DEMO_PIN = "1234";
const NAMES = ["Aarav", "Sita", "Bibek", "Nima", "Priya", "Kiran", "Maya", "Tashi", "Asmita", "Rohan", "Gita", "Sagar", "Anu", "Dawa", "Mina"];
const AVATARS = ["panda", "rhino", "danphe", "yak", "tiger", "elephant"];

/** Two invented schools. All people are made up. */
export async function seedDemo(db: PrismaClient) {
  const look = { nameEn: "Bodhi Sansaar School (Demo)", nameNe: "बोधि संसार विद्यालय (नमुना)", taglineEn: "Learn Today, Lead Tomorrow", taglineNe: "आज सिकौँ, भोलि नेतृत्व गरौँ" };
  if (await db.school.findUnique({ where: { code: "HIMAL" } })) {
    await db.school.updateMany({ where: { code: "HIMAL", nameEn: "Himal Demo School" }, data: look }); // demo made before branding
    return false;
  }
  const [password, pin] = await Promise.all([hashSecret(DEMO_PASSWORD), hashSecret(DEMO_PIN)]);
  const year = { bsYear: 2083, startsOn: new Date("2026-04-14"), endsOn: new Date("2027-04-13"), isCurrent: true };

  const himal = await db.school.create({ data: { code: "HIMAL", ...look, academicYears: { create: year } }, include: { academicYears: true } });
  const taal = await db.school.create({ data: { code: "TAAL", nameEn: "Taal Demo School", nameNe: "ताल नमुना विद्यालय", academicYears: { create: year } }, include: { academicYears: true } });
  const staff = (schoolId: string | null, role: "TEACHER" | "SCHOOL_ADMIN" | "SUPER_ADMIN", name: string, email: string) =>
    db.staff.create({ data: { schoolId, role, name, email, passwordHash: password } });
  await staff(null, "SUPER_ADMIN", "Platform Demo", "super@demo.test");
  await staff(himal.id, "SCHOOL_ADMIN", "Principal Demo", "admin@demo.test");
  await staff(taal.id, "SCHOOL_ADMIN", "Taal Principal Demo", "taal.admin@demo.test");
  const junior = await staff(himal.id, "TEACHER", "Teacher Demo", "teacher@demo.test");
  const senior = await staff(himal.id, "TEACHER", "Senior Teacher Demo", "teacher2@demo.test");
  const other = await staff(taal.id, "TEACHER", "Taal Teacher Demo", "taal.teacher@demo.test");

  const addClass = async (school: typeof himal, grade: number, teacherId: string, count: number) => {
    const cls = await db.classSection.create({ data: { schoolId: school.id, academicYearId: school.academicYears[0]!.id, grade } });
    await db.teacherClass.create({ data: { schoolId: school.id, teacherId, classId: cls.id } });
    for (let i = 0; i < count; i++) {
      const n = (grade - 1) * 3 + i;
      const s = await db.student.create({
        data: { schoolId: school.id, code: `${grade}${String(i + 1).padStart(2, "0")}`, name: `${NAMES[n % NAMES.length]} Demo`, avatar: AVATARS[n % AVATARS.length]!, pinHash: pin },
      });
      await db.enrollment.create({ data: { schoolId: school.id, studentId: s.id, classId: cls.id } });
    }
  };
  for (const grade of [1, 2, 3]) await addClass(himal, grade, junior.id, 3);
  for (const grade of [4, 5]) await addClass(himal, grade, senior.id, 3);
  await addClass(taal, 2, other.id, 2);
  return true;
}
