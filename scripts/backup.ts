/** Saves every record to one file, or restores that file into an empty database. See docs/DEPLOYMENT.md. */
import "dotenv/config";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import pg from "pg";

// Sign-ins are left out on purpose: a restored copy must not bring old sessions back to life.
const SKIP = ["_prisma_migrations", "Session", "LoginThrottle"];
type Backup = { app: "sikai"; made: string; migrations: string[]; tables: { name: string; rows: string[] }[] };
const id = pg.escapeIdentifier;
const migrations = async (c: pg.Client) => (await c.query(`select migration_name n from "_prisma_migrations" where finished_at is not null order by 1`)).rows.map((r) => r.n as string);

/** Table names, each after the tables it refers to. */
async function tables(c: pg.Client) {
  const names = (await c.query(`select tablename n from pg_tables where schemaname='public' order by 1`)).rows.map((r) => r.n as string).filter((n) => !SKIP.includes(n));
  const links = (await c.query(`select a.relname child, b.relname parent from pg_constraint k join pg_class a on a.oid=k.conrelid join pg_class b on b.oid=k.confrelid where k.contype='f' and a.oid<>b.oid`)).rows as { child: string; parent: string }[];
  const done: string[] = [];
  while (done.length < names.length) {
    const ready = names.filter((n) => !done.includes(n) && links.every((l) => l.child !== n || done.includes(l.parent) || !names.includes(l.parent)));
    if (!ready.length) throw new Error("Tables refer to each other in a circle");
    done.push(...ready);
  }
  return done;
}
export async function save(url: string): Promise<Buffer> {
  const c = new pg.Client(url);
  await c.connect();
  try {
    await c.query("begin isolation level repeatable read read only"); // one moment in time, even while children play
    const out: Backup = { app: "sikai", made: new Date().toISOString(), migrations: await migrations(c), tables: [] };
    for (const name of await tables(c)) out.tables.push({ name, rows: (await c.query(`select row_to_json(t)::text r from ${id(name)} t`)).rows.map((r) => r.r as string) });
    return gzipSync(JSON.stringify(out));
  } finally { await c.end(); }
}
export async function restore(url: string, file: Buffer) {
  const data = JSON.parse(gunzipSync(file).toString("utf8")) as Backup;
  if (data.app !== "sikai") throw new Error("This is not a SikAI backup");
  const c = new pg.Client(url);
  await c.connect();
  try {
    if (JSON.stringify(await migrations(c)) !== JSON.stringify(data.migrations)) throw new Error("The database and the backup have different table versions. Use the app version that made the backup.");
    const order = await tables(c);
    await c.query("begin");
    for (const name of order) if ((await c.query(`select 1 from ${id(name)} limit 1`)).rowCount) throw new Error(`The database is not empty (${name}). Nothing was changed.`);
    for (const name of order) {
      const rows = data.tables.find((t) => t.name === name)?.rows ?? [];
      for (let i = 0; i < rows.length; i += 1000) await c.query(`insert into ${id(name)} select * from json_populate_recordset(null::${id(name)}, $1::json)`, [`[${rows.slice(i, i + 1000).join(",")}]`]);
    }
    await c.query("commit");
    return data.tables.reduce((n, t) => n + t.rows.length, 0);
  } finally { await c.end(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , what, file] = process.argv, url = process.env.DATABASE_URL;
  try {
    if (!url) throw new Error("DATABASE_URL is not set");
    if (what === "save") {
      mkdirSync("backups", { recursive: true });
      const to = path.join("backups", `sikai-${new Date().toISOString().replace(/[:.]/g, "-")}.json.gz`);
      writeFileSync(to, await save(url), { mode: 0o600 });
      console.log(`Saved ${to}\nIt contains children's records. Keep it private.`);
    } else if (what === "restore" && file) console.log(`Restored ${await restore(url, readFileSync(file))} records.`);
    else throw new Error("Use: npm run db:backup   or   npm run db:restore -- backups/<file>");
  } catch (e) { console.error((e as Error).message); process.exitCode = 1; }
}
