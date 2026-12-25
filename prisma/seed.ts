import "dotenv/config";
import { db } from "../src/server/db";
import { DEMO_PASSWORD, DEMO_PIN, seedContent, seedDemo } from "./seed-data";

const contentOnly = process.argv.includes("--content-only") || process.env.SEED_CONTENT_ONLY === "1";
console.log(`Starter topics added: ${await seedContent(db)}`);
if (!contentOnly) {
  const host = new URL(process.env.DATABASE_URL!).hostname;
  if (!["127.0.0.1", "localhost", "::1", "[::1]"].includes(host) && process.env.ALLOW_DEMO_ACCOUNTS !== "1") {
    console.log("Demo accounts skipped: the database is not on this computer, and demo passwords are public.");
  } else {
    console.log((await seedDemo(db)) ? "Demo schools added." : "Demo schools already exist.");
    console.log(`Student: school HIMAL, ID 201, PIN ${DEMO_PIN}\nStaff: teacher@demo.test, admin@demo.test, super@demo.test, password ${DEMO_PASSWORD}`);
  }
}
await db.$disconnect();
