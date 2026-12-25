// First-time setup: npm run setup
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
process.chdir(path.resolve(import.meta.dirname, ".."));
if (!existsSync(".env")) { copyFileSync(".env.example", ".env"); console.log("Created .env"); }
const steps = [["node", ["scripts/db.mjs", "start"]], ["npx", ["prisma", "generate"]], ["npx", ["prisma", "migrate", "deploy"]], ["npx", ["tsx", "prisma/seed.ts"]]];
for (const [cmd, args] of steps) {
  const r = spawnSync([cmd, ...args].join(" "), { stdio: "inherit", shell: true });
  if (r.status !== 0) { console.error(`\nSetup stopped at: ${cmd} ${args.join(" ")}`); process.exit(1); }
}
console.log("\nReady. Start with: npm run dev   then open http://localhost:3000");
