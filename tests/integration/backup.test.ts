import { execSync } from "node:child_process";
import pg from "pg";
import { afterAll, beforeAll, expect, it } from "vitest";
import { gunzipSync } from "node:zlib";
import { restore, save } from "../../scripts/backup";
import { db } from "@/server/db";
import { loginStudent } from "@/server/login";
import { syncRun, openActivity, overview } from "@/server/play";
import { newId } from "@/lib/id";
import { seedContent, seedDemo } from "../../prisma/seed-data";

const from = process.env.DATABASE_URL!, to = from.replace(/_test$/, "_restore_test");
const admin = async (sql: string) => { const c = new pg.Client(from); await c.connect(); await c.query(sql); await c.end(); };
const contents = (b: Buffer) => { const { tables } = JSON.parse(gunzipSync(b).toString()) as { tables: { name: string; rows: string[] }[] }; return Object.fromEntries(tables.map((t) => [t.name, [...t.rows].sort()])); };

beforeAll(async () => {
  await seedContent(db); await seedDemo(db);
  await admin("drop database if exists sikai_restore_test"); await admin("create database sikai_restore_test");
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: to }, stdio: "pipe" });
}, 60_000);
afterAll(() => db.$disconnect());

it("restores identical records into an empty database, and never over existing ones", async () => {
  const s = await db.student.findFirstOrThrow({ where: { code: "201", school: { code: "HIMAL" } } });
  const a = (await openActivity(s, (await overview(s)).activities.find((x) => x.template === "QUIZ")!.id))!, at = new Date().toISOString();
  await syncRun(s, { studentId: s.id, runId: newId(), activityId: a.id, startedAt: at, finished: false, attempts: [{ id: newId(), questionId: a.questions[0]!.id, response: { kind: "choice", choice: 0 }, timeMs: 5, hints: 0, retries: 0, answeredAt: at }] });
  await loginStudent("HIMAL", "201", "1234", "10.9.9.9");
  const backup = await save(from);
  expect(contents(backup).Attempt!.length).toBeGreaterThan(0);
  expect(contents(backup)).not.toHaveProperty("Session");
  expect(await restore(to, backup)).toBeGreaterThan(400);
  expect(contents(await save(to))).toEqual(contents(backup));
  await expect(restore(to, backup)).rejects.toThrow("not empty");
}, 60_000);
