import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { findSession, loginCard, loginStaff, loginStudent } from "@/server/login";
import { openActivity, overview, syncRun, syncSchema, type PlayActivity, type SyncBody } from "@/server/play";
import { classDetail, issueCards, listClasses, platformOverview, schoolOverview, studentEvidence } from "@/server/staff";
import { DEMO_PASSWORD, DEMO_PIN, seedContent, seedDemo } from "../../prisma/seed-data";
import type { Response } from "@/lib/grading";
import { newId } from "@/lib/id";

const student = (school: string, code: string) => db.student.findFirstOrThrow({ where: { code, school: { code: school } } });
const staff = (email: string) => db.staff.findUniqueOrThrow({ where: { email } });
const answer = (q: PlayActivity["questions"][number], right = true): Response => {
  const p = q.payload;
  if (p.kind === "choice") return { kind: "choice", choice: right ? p.answer : (p.answer + 1) % p.options.length };
  if (p.kind === "pairs") return { kind: "pairs", moves: right ? p.pairs.map((_, i) => [i, i]) : [[0, 1], ...p.pairs.map((_, i): [number, number] => [i, i])] };
  const o = p.items.map((_, i) => i);
  return { kind: "order", order: right ? o : o.reverse() };
};
const body = (who: { id: string }, a: PlayActivity, right: (i: number) => boolean = () => true): SyncBody => ({
  studentId: who.id, runId: newId(), activityId: a.id, startedAt: new Date().toISOString(), finished: true,
  attempts: a.questions.map((q, i) => ({ id: newId(), questionId: q.id, response: answer(q, right(i)), timeMs: 900, hints: 0, retries: 0, answeredAt: new Date().toISOString() })),
});

beforeAll(async () => { await seedContent(db); await seedDemo(db); }, 60_000);
beforeEach(async () => { await db.missionRun.deleteMany(); await db.loginThrottle.deleteMany(); });
afterAll(() => db.$disconnect());

it("seeds without duplicating", async () => {
  const before = await db.question.count();
  expect(await seedContent(db)).toBe(0);
  expect(await seedDemo(db)).toBe(false);
  expect(await db.question.count()).toBe(before);
});

describe("sign-in", () => {
  it("accepts the right PIN, ignoring case and spaces in the school code", async () => {
    const r = await loginStudent(" himal ", "201", DEMO_PIN, "1.1.1.1");
    expect(r.ok && (await findSession(r.token))?.student?.code).toBe("201");
  });
  it("gives the same reply for a wrong PIN and an unknown student", async () => {
    expect(await loginStudent("HIMAL", "201", "0000", "x")).toEqual({ ok: false, reason: "wrong" });
    expect(await loginStudent("HIMAL", "999", "0000", "x")).toEqual({ ok: false, reason: "wrong" });
  });
  it("does not accept a student ID at another school", async () => {
    expect((await loginStudent("TAAL", "301", DEMO_PIN, "x")).ok).toBe(false);
  });
  it("locks after five guesses, even when they arrive together", async () => {
    const rs = await Promise.all(Array.from({ length: 12 }, () => loginStudent("HIMAL", "202", "0000", "x")));
    expect(rs.filter((r) => !r.ok && r.reason === "wrong")).toHaveLength(5);
    expect(await loginStudent("HIMAL", "202", DEMO_PIN, "x")).toEqual({ ok: false, reason: "locked" });
    expect((await loginStudent("HIMAL", "203", DEMO_PIN, "x")).ok).toBe(true);
  });
  it("signs staff in and expires old sessions", async () => {
    const r = await loginStaff("Teacher@demo.test", DEMO_PASSWORD, "x");
    if (!r.ok) throw new Error("login failed");
    expect(r.role).toBe("TEACHER");
    await db.session.updateMany({ data: { expiresAt: new Date(0) } });
    expect(await findSession(r.token)).toBeNull();
    expect((await loginStaff("teacher@demo.test", "wrong", "x")).ok).toBe(false);
  });
  it("cancels the old PIN, card and session when a new card is made", async () => {
    const teacher = await staff("teacher@demo.test");
    const s = await student("HIMAL", "103");
    const cls = (await listClasses(teacher)).find((c) => c.grade === 1)!;
    const [first] = (await issueCards(teacher, cls.id, [s.id]))!;
    const one = await loginCard(first!.token, "x");
    if (!one.ok) throw new Error("card failed");
    const [second] = (await issueCards(teacher, cls.id, [s.id]))!;
    expect((await loginCard(first!.token, "x")).ok).toBe(false);
    expect(await findSession(one.token)).toBeNull();
    expect((await loginCard(second!.token, "x")).ok).toBe(true);
    expect((await loginStudent("HIMAL", "103", second!.pin, "x")).ok).toBe(true);
    const row = await student("HIMAL", "103");
    expect(JSON.stringify(row)).not.toContain(second!.token);
    expect(await db.auditLog.count({ where: { targetId: s.id, action: "student.card_issued" } })).toBe(2);
  });
});

describe("playing", () => {
  it("offers three missions and stores a finished one with server-graded answers", async () => {
    const s = await student("HIMAL", "201");
    const before = await overview(s);
    expect(before.missions).toHaveLength(3);
    expect(before.stars).toBe(0);
    const a = (await openActivity(s, before.missions[0]!.id))!;
    const b = body(s, a, (i) => i !== 0);
    const r = await syncRun(s, b);
    expect(r).toMatchObject({ ok: true, completed: true, right: a.questions.length - 1, total: a.questions.length });
    const after = await overview(s);
    expect(after.missions.map((m) => m.id)).toEqual(before.missions.map((m) => m.id));
    expect(after.missions[0]!.doneToday).toBe(true);
    expect(after.streak).toBe(1);
  });
  it("stores a resent run once, even when sent at the same time", async () => {
    const s = await student("HIMAL", "201");
    const a = (await openActivity(s, (await overview(s)).missions[0]!.id))!;
    const b = body(s, a);
    await Promise.all(Array.from({ length: 5 }, () => syncRun(s, b)));
    await syncRun(s, { ...b, attempts: b.attempts.map((x) => ({ ...x, id: newId() })) });
    expect(await db.attempt.count({ where: { runId: b.runId } })).toBe(a.questions.length);
  });
  it("keeps the first answer and resumes an unfinished run", async () => {
    const s = await student("HIMAL", "202");
    const a = (await openActivity(s, (await overview(s)).missions[0]!.id))!;
    const b = body(s, a, () => false);
    await syncRun(s, { ...b, finished: false, attempts: b.attempts.slice(0, 1) });
    const cheat = { ...b, finished: true, attempts: [{ ...b.attempts[0]!, response: answer(a.questions[0]!) }] };
    expect(await syncRun(s, cheat)).toMatchObject({ completed: false, right: 0 });
    expect((await openActivity(s, a.id))!.resume).toMatchObject({ runId: b.runId, answered: [{ questionId: a.questions[0]!.id, correct: false }] });
    expect((await overview(s)).next?.id).toBe(a.id);
  });
  it("refuses another child's run, another class's activity and foreign questions", async () => {
    const [s, friend, older] = await Promise.all([student("HIMAL", "201"), student("HIMAL", "202"), student("HIMAL", "501")]);
    const mine = (await openActivity(s, (await overview(s)).missions[0]!.id))!;
    const theirs = (await openActivity(older, (await overview(older)).missions[0]!.id))!;
    const b = body(s, mine);
    await syncRun(s, b);
    expect(await syncRun(friend, b)).toEqual({ ok: false, error: "other-student" });
    expect(await syncRun(friend, { ...b, studentId: friend.id })).toEqual({ ok: false, error: "forbidden" });
    expect(await openActivity(s, theirs.id)).toBeNull();
    expect(await syncRun(s, body(s, theirs))).toEqual({ ok: false, error: "forbidden" });
    expect(await syncRun(s, { ...b, runId: newId(), attempts: body(s, theirs).attempts })).toEqual({ ok: false, error: "invalid" });
  });
  it("ignores a client that claims its own result", () => {
    const x = { studentId: newId(), runId: newId(), activityId: newId(), startedAt: new Date().toISOString(), finished: true, attempts: [], stars: 3 };
    expect(syncSchema.safeParse(x).success).toBe(false);
  });
  it("hides anything not published", async () => {
    const s = await student("HIMAL", "201");
    const id = (await overview(s)).missions[0]!.id;
    for (const status of ["DRAFT", "REVIEWED", "ARCHIVED"] as const) {
      await db.activity.update({ where: { id }, data: { status } });
      expect(await openActivity(s, id)).toBeNull();
      expect((await overview(s)).activities.some((a) => a.id === id)).toBe(false);
    }
    await db.activity.update({ where: { id }, data: { status: "PUBLISHED" } });
  });
});

describe("school isolation", () => {
  it("shows evidence to the child's teacher and principal, and to nobody else", async () => {
    const s = await student("HIMAL", "201");
    const a = (await openActivity(s, (await overview(s)).missions[0]!.id))!;
    await syncRun(s, body(s, a));
    const classId = (await listClasses(await staff("teacher@demo.test"))).find((c) => c.grade === 2)!.id;
    for (const email of ["teacher@demo.test", "admin@demo.test"]) {
      expect((await studentEvidence(await staff(email), s.id))?.total, email).toBe(a.questions.length);
      expect((await classDetail(await staff(email), classId))?.students, email).toHaveLength(3);
    }
    for (const email of ["teacher2@demo.test", "taal.teacher@demo.test", "taal.admin@demo.test", "super@demo.test"]) {
      const who = await staff(email);
      expect(await studentEvidence(who, s.id), email).toBeNull();
      expect(await classDetail(who, classId), email).toBeNull();
      expect(await issueCards(who, classId, [s.id]), email).toBeNull();
    }
  });
  it("ignores students of another class when making cards", async () => {
    const t = await staff("teacher@demo.test");
    const cls = (await listClasses(t)).find((c) => c.grade === 1)!;
    expect(await issueCards(t, cls.id, [(await student("TAAL", "201")).id, (await student("HIMAL", "501")).id])).toEqual([]);
  });
  it("is enforced by the database too", async () => {
    const s = await student("HIMAL", "201");
    const taal = await db.school.findUniqueOrThrow({ where: { code: "TAAL" }, include: { classes: true } });
    await expect(db.enrollment.create({ data: { schoolId: taal.id, studentId: s.id, classId: taal.classes[0]!.id } })).rejects.toThrow();
    await expect(db.enrollment.create({ data: { schoolId: s.schoolId, studentId: s.id, classId: taal.classes[0]!.id } })).rejects.toThrow();
  });
  it("gives each overview only to its role", async () => {
    expect((await schoolOverview(await staff("taal.admin@demo.test")))?.students).toBe(2);
    expect(await schoolOverview(await staff("teacher@demo.test"))).toBeNull();
    expect(await platformOverview(await staff("admin@demo.test"))).toBeNull();
    expect((await platformOverview(await staff("super@demo.test")))?.schools).toHaveLength(2);
  });
});
