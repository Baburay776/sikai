import { execSync } from "node:child_process";
import pg from "pg";
export default async function () {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://sikai@127.0.0.1:54329/sikai_test";
  if (!new URL(url).pathname.endsWith("_test")) throw new Error("Refusing to reset a database whose name does not end in _test");
  const c = new pg.Client(url);
  await c.connect();
  await c.query('drop schema if exists public cascade; create schema public;');
  await c.end();
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "pipe" });
}
