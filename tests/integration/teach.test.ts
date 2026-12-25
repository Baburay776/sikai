import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { db } from "@/server/db";
import { offlinePack, openActivity, overview, syncRun } from "@/server/play";
import { listClasses } from "@/server/staff";
import { addMarks, approveMarks, assign, attentionQueue, changeMark, dashboard, findStudents, followUp, heatmap, importStudents, listMarks } from "@/server/teach";
import { seedContent, seedDemo } from "../../prisma/seed-data";
import { newId } from "@/lib/id";

const student = (code: string, school = "HIMAL") => db.student.findFirstOrThrow({ where: { code, school: { code: school } } });
const staff = (name: string) => db.staff.findUniqueOrThrow({ where: { email: `${name}@demo.test` } });
/** Plays an activity, all right or all wrong. */
async function play(code: string, activityId: string, right: boolean, at = new Date()) {
  const s = await student(code), a = (await openActivity(s, activityId))!;
  const r = await syncRun(s, {
    studentId: s.id, runId: newId(), activityId, startedAt: at.toISOString(), finished: true,
    attempts: a.questions.map((q) => {
      const p = q.payload;
      return { id: newId(), questionId: q.id, timeMs: 1000, hints: 0, retries: 0, answeredAt: at.toISOString(),
        response: p.kind === "choice" ? { kind: "choice" as const, choice: right ? 0 : 1 } : p.kind === "pairs" ? { kind: "pairs" as const, moves: right ? p.pairs.map((_, i): [number, number] => [i, i]) : [[0, 1] as [number, number]] } : { kind: "order" as const, order: right ? p.items.map((_, i) => i) : [1] } };
    }),
  }, at);
  expect(r.ok).toBe(true);
}
const find = async (grade: number, subject: string, position = 1) => (await db.activity.findFirstOrThrow({ where: { position, topic: { unit: { subject: { key: subject, grade: { grade } } } } } })).id;

beforeAll(async () => { await seedContent(db); await seedDemo(db); }, 60_000);
beforeEach(async () => { await db.missionRun.deleteMany(); await db.followUp.deleteMany(); await db.assignment.deleteMany(); await db.mark.deleteMany(); });
afterAll(() => db.$disconnect());

it("puts a struggling child in the queue until the teacher resolves it, and back after new misses", async () => {
  const t = await staff("teacher"), maths = await find(2, "maths"), s = await student("201");
  expect(await attentionQueue(t)).toEqual([]);
  await play("201", maths, false);
  await play("202", maths, true);
  const [item, ...rest] = (await attentionQueue(t))!;
  expect(rest).toEqual([]);
  expect(item).toMatchObject({ kind: "topic", misses: 5, recent: 5, student: { code: "201" }, topic: { nameEn: "Tens and ones" }, before: { nameEn: "Counting to 10" } });
  const topicId = item!.kind === "topic" ? item!.topic.id : "";
  await followUp(t, { studentId: s.id, topicId, kind: "NOTE", note: "Used sticks" });
  expect((await attentionQueue(t))![0]!.notes).toMatchObject([{ note: "Used sticks" }]);
  await followUp(t, { studentId: s.id, topicId, kind: "RESOLVED" });
  expect(await attentionQueue(t)).toEqual([]);
  await play("201", maths, false);
  expect(await attentionQueue(t)).toHaveLength(1);
});
it("notices a child who stopped playing, but not one who never began", async () => {
  await play("201", await find(2, "maths"), true);
  await db.attempt.updateMany({ data: { answeredAt: new Date(Date.now() - 9 * 86_400_000) } });
  expect(await attentionQueue(await staff("teacher"))).toMatchObject([{ kind: "quiet", days: 9, student: { code: "201" } }]);
});
it("shows a dashboard built only from real answers", async () => {
  const t = await staff("teacher");
  expect(await dashboard(t)).toMatchObject({ students: 9, activeToday: 0, mastery: null, needSupport: 0, stars: 0, subjects: [], recent: [] });
  await play("201", await find(2, "maths"), false);
  await play("202", await find(2, "maths"), true);
  const d = (await dashboard(t))!;
  expect(d).toMatchObject({ activeToday: 2, mastery: 0.5, needSupport: 1, missions: 2, stars: 4 });
  expect(d.week.filter((x) => x.thisWeek)).toEqual([{ thisWeek: { value: 0.5, answers: 10 }, lastWeek: null }]);
  const h = (await heatmap(t))!;
  expect(h.cell((await student("202")).id, h.topics[0]!.id)).toMatchObject({ band: "secure" });
});
it("puts assigned work first and ticks it off", async () => {
  const t = await staff("teacher"), s = await student("201"), other = await student("101"), id = await find(2, "serofero", 2);
  expect(await assign(t, id, [s.id, other.id])).toBe(1); // other is in Class 1
  expect(await assign(t, id, [s.id])).toBe(0); // already waiting
  expect((await overview(s)).missions[0]).toMatchObject({ id, why: "teacher", doneToday: false });
  await play("201", id, true);
  expect((await overview(s)).missions[0]).toMatchObject({ id, doneToday: true });
  expect((await overview(s, new Date(Date.now() + 86_400_000))).missions.some((m) => m.why === "teacher")).toBe(false);
});
it("brings back a weak topic the next day", async () => {
  const id = await find(2, "maths");
  await play("201", id, false);
  const s = await student("201");
  expect((await overview(s)).missions.some((m) => m.why === "revise")).toBe(false);
  expect((await overview(s, new Date(Date.now() + 86_400_000))).missions[0]).toMatchObject({ id, why: "revise" });
});
it("keeps marks as drafts until approved, and records every change with a reason", async () => {
  const t = await staff("teacher"), cls = (await listClasses(t)).find((c) => c.grade === 2)!, s = await student("201"), outsider = await student("501");
  const input = { classId: cls.id, term: 1, subjectKey: "nepali", kind: "ORAL" as const, title: "Reading aloud", outOf: 10, scores: [{ studentId: s.id, score: 7.5 }, { studentId: outsider.id, score: 9 }] };
  expect(await addMarks(t, input)).toBe(1);
  const [m] = await listMarks(t, { classId: cls.id });
  expect(m).toMatchObject({ score: 7.5, approvedAt: null });
  expect(await approveMarks(await staff("teacher2"), [m!.id])).toBe(0);
  expect(await approveMarks(t, [m!.id])).toBe(1);
  expect(await changeMark(t, m!.id, 8, " ")).toBe(false);
  expect(await changeMark(t, m!.id, 11, "typo")).toBe(false);
  expect(await changeMark(await staff("taal.teacher"), m!.id, 8, "x")).toBe(false);
  expect(await changeMark(t, m!.id, 8, "Heard again")).toBe(true);
  expect((await listMarks(t, { studentId: s.id }))[0]).toMatchObject({ score: 8, approvedAt: null, changes: [{ from: 7.5, to: 8, reason: "Heard again" }] });
});
it("imports a class list all or nothing", async () => {
  const t = await staff("teacher"), cls = (await listClasses(t)).find((c) => c.grade === 3)!, before = await db.student.count();
  expect(await importStudents(t, cls.id, [{ name: "New One", code: null }, { name: "Clash", code: "201" }])).toEqual({ taken: ["201"] });
  expect(await db.student.count()).toBe(before);
  expect(await importStudents(t, cls.id, [{ name: "New One", code: null }, { name: "New Two", code: "3X" }])).toEqual({ added: 2 });
  expect((await findStudents(t, "new one"))[0]).toMatchObject({ code: "304", class: { grade: 3 } });
  await db.student.deleteMany({ where: { name: { in: ["New One", "New Two"] } } });
});
it("keeps other schools and classes out of every teacher tool", async () => {
  const s = await student("201"), cls = (await listClasses(await staff("teacher"))).find((c) => c.grade === 2)!, id = await find(2, "maths");
  await play("201", id, false);
  for (const name of ["teacher2", "taal.teacher", "taal.admin", "super"]) {
    const who = await staff(name);
    expect(await dashboard(who, cls.id), name).toBeNull();
    expect(await heatmap(who, cls.id), name).toBeNull();
    expect((await attentionQueue(who)) ?? [], name).toEqual([]);
    expect((await findStudents(who, "201")).some((x) => x.id === s.id), name).toBe(false);
    expect(await followUp(who, { studentId: s.id, topicId: null, kind: "RESOLVED" }), name).toBe(false);
    expect((await assign(who, id, [s.id])) ?? 0, name).toBe(0);
    expect(await listMarks(who, { studentId: s.id }), name).toEqual([]);
    expect(await importStudents(who, cls.id, [{ name: "X", code: null }]), name).toBeNull();
  }
});
it("gives the phone a pack, and refuses answers played by someone else", async () => {
  const s = await student("201"), friend = await student("202"), pack = await offlinePack(s);
  expect(pack.activities).toHaveLength((await overview(s)).activities.length);
  expect(pack.missions).toHaveLength(3);
  expect(JSON.stringify(pack)).not.toContain(s.pinHash);
  const body = { studentId: friend.id, runId: newId(), activityId: pack.activities[0]!.id, startedAt: new Date().toISOString(), finished: false, attempts: [] };
  expect(await syncRun(s, body)).toEqual({ ok: false, error: "other-student" });
});
