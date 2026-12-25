// Runs a private PostgreSQL inside .local-db for development. Nothing is installed on the computer.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import net from "node:net";
import pg from "pg";

const PORT = 54329;
const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, ".local-db");
const data = path.join(dir, "data");

function binaries() {
  const os = { win32: "windows", darwin: "darwin", linux: "linux" }[process.platform];
  const require = createRequire(createRequire(import.meta.url).resolve("embedded-postgres"));
  const entry = require.resolve(`@embedded-postgres/${os}-${process.arch}`);
  return path.join(entry.slice(0, entry.lastIndexOf(`${os}-${process.arch}`)), `${os}-${process.arch}`, "native", "bin");
}
const run = (tool, args) => {
  const exe = path.join(binaries(), tool + (process.platform === "win32" ? ".exe" : ""));
  return spawnSync(exe, args, { stdio: "ignore", windowsHide: true }).status;
};
const listening = () =>
  new Promise((ok) => {
    const s = net.connect(PORT, "127.0.0.1");
    s.once("connect", () => (s.destroy(), ok(true)));
    s.once("error", () => ok(false));
  });

export async function start() {
  if (!existsSync(path.join(data, "PG_VERSION"))) {
    mkdirSync(dir, { recursive: true });
    console.log("Creating the local database...");
    // "trust" is acceptable only because the server listens on this computer alone.
    if (run("initdb", ["-D", data, "-U", "sikai", "-A", "trust", "-E", "UTF8", "--locale=C"]) !== 0)
      throw new Error("initdb failed");
  }
  if (!(await listening())) {
    const status = run("pg_ctl", ["-D", data, "-l", path.join(dir, "postgres.log"), "-w", "-o", `-p ${PORT} -c listen_addresses=127.0.0.1`, "start"]);
    if (status !== 0) throw new Error("PostgreSQL did not start. See .local-db/postgres.log");
  }
  const client = new pg.Client(`postgresql://sikai@127.0.0.1:${PORT}/postgres`);
  await client.connect();
  for (const name of ["sikai", "sikai_test", "sikai_e2e"]) {
    const { rowCount } = await client.query("select 1 from pg_database where datname=$1", [name]);
    if (!rowCount) await client.query(`create database ${name}`);
  }
  await client.end();
  console.log(`Local database is running on 127.0.0.1:${PORT}`);
}

const command = process.argv[2];
if (command === "start") await start();
else if (command === "stop") {
  if (existsSync(data)) run("pg_ctl", ["-D", data, "-m", "fast", "-w", "stop"]);
  console.log("Local database stopped.");
}
