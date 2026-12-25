import { execSync } from "node:child_process";
import pg from "pg";
/** Builds a fresh demo database used only by the browser tests. Run `npm run build` first. */
export default async function () {
  const DATABASE_URL = "postgresql://sikai@127.0.0.1:54329/sikai_e2e";
  const c = new pg.Client(DATABASE_URL);
  await c.connect();
  await c.query("drop schema if exists public cascade; create schema public;");
  await c.end();
  for (const cmd of ["npx prisma migrate deploy", "npx tsx prisma/seed.ts"]) execSync(cmd, { env: { ...process.env, DATABASE_URL }, stdio: "pipe" });
}
