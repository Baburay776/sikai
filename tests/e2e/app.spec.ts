import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
import type { Payload } from "../../src/lib/content-schema";
import { describe as words } from "../../src/components/Visual";
import { say, type Lang } from "../../src/lib/i18n";

const db = new pg.Pool({ connectionString: "postgresql://sikai@127.0.0.1:54329/sikai_e2e" });
test.afterAll(() => db.end());

const problems: string[] = [];
test.beforeEach(({ page }) => {
  problems.length = 0;
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_INTERNET|ERR_FAILED/.test(m.text())) problems.push(m.text()); });
});
test.afterEach(() => expect(problems, "browser errors").toEqual([]));

async function student(page: Page, code: string, lang: Lang = "en", pin = "1234") {
  await page.goto("/login");
  await page.getByLabel(/School code|विद्यालय कोड/).fill("himal");
  await page.getByLabel(/Student ID|विद्यार्थी आईडी/).fill(code);
  await page.getByLabel(/^(PIN|पिन)$/).fill(pin);
  await page.getByRole("button", { name: /Let's go|जाऔँ/ }).click();
  await page.waitForURL("**/home");
  if (lang === "en") { await page.getByRole("button", { name: "English" }).click(); await expect(page.getByRole("heading", { name: /^Namaste/ })).toBeVisible(); }
}
async function staff(page: Page, email: string) {
  await page.goto("/staff/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("sikai-demo-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/(teacher|school|admin)$/);
}
const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "sideways scroll on " + page.url()).toBeLessThanOrEqual(0);

const NEXT = /^(Next|अर्को)$/;
type Row = { id: string; payload: Payload; subject: string };
async function questions(activity: string): Promise<Row[]> {
  return (await db.query(`select q.id, q.payload, s.key subject from "ActivityQuestion" aq join "Question" q on q.id=aq."questionId" join "Activity" a on a.id=aq."activityId" join "Topic" t on t.id=a."topicId" join "Unit" u on u.id=t."unitId" join "Subject" s on s.id=u."subjectId" where a.id=$1 order by aq.position`, [activity])).rows;
}
async function activityId(grade: number, subject: string, template: string): Promise<string> {
  return (await db.query(`select a.id from "Activity" a join "Topic" t on t.id=a."topicId" join "Unit" u on u.id=t."unitId" join "Subject" s on s.id=u."subjectId" join "CurriculumGrade" g on g.id=s."gradeId" where g.grade=$1 and s.key=$2 and a.template::text=$3 order by a.position limit 1`, [grade, subject, template])).rows[0].id;
}
/** Answers one question by tapping, optionally making a mistake first. */
async function solve(page: Page, q: Row, lang: Lang, mistake = false) {
  const p = q.payload;
  const name = (f: { text?: unknown; visual?: unknown }) => [f.text && say(f.text as never, lang, q.subject), f.visual && words(f.visual as never, lang, q.subject)].filter(Boolean).join(", ");
  const tap = (f: object) => page.getByRole("button", { name: name(f), exact: true });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(say(p.prompt, lang, q.subject));
  if (p.kind === "choice") {
    if (mistake) { await tap(p.options.find((_, i) => i !== p.answer)!).click(); await expect(page.getByText(say(p.hint, lang, q.subject))).toBeVisible(); }
    await tap(p.options[p.answer]!).click();
  } else if (p.kind === "pairs") {
    if (mistake) { await tap(p.pairs[0]!.left).click(); await tap(p.pairs[1]!.right).click(); }
    for (const x of p.pairs) { await tap(x.left).click(); await tap(x.right).click(); }
  } else {
    const check = page.getByRole("button", { name: /^(Check|जाँच)$/ });
    if (mistake) { for (const x of [...p.items].reverse()) await tap(x).click(); await check.click(); }
    for (const x of p.items) await tap(x).click();
    await check.click();
  }
}
async function toGame(page: Page) {
  await page.getByRole("button", { name: /Go to the game|सिधै खेलमा/ }).click();
}

test("a student finishes each kind of game and the teacher sees the evidence", async ({ page, browser }, info) => {
  const phone = info.project.name === "phone", code = phone ? "302" : "202", grade = phone ? 3 : 2;
  await student(page, code);
  await fits(page);
  await page.screenshot({ path: `.shots/home-${info.project.name}.png`, fullPage: true });
  let total = 0;
  for (const [subject, template] of [["maths", "QUIZ"], ["maths", "MATCH"], ["maths", "ORDER"]] as const) {
    const id = await activityId(grade, subject, template), qs = await questions(id);
    await page.goto(`/play/${id}`);
    if (template === "QUIZ") { await expect(page.getByText(/^Lesson:/)).toBeVisible(); await page.screenshot({ path: `.shots/lesson-${info.project.name}.png` }); }
    await toGame(page);
    for (const [i, q] of qs.entries()) {
      if (i === 0) await page.screenshot({ path: `.shots/${template}-${info.project.name}.png`, fullPage: true });
      await fits(page);
      await solve(page, q, "en", i === 0);
      await page.getByRole("button", { name: NEXT }).click();
      total++;
    }
    await expect(page.getByRole("heading", { name: "Mission complete!" })).toBeVisible();
    await expect(page.getByText(`You got ${qs.length - 1} of ${qs.length} right`)).toBeVisible();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    if (template === "QUIZ") { await page.waitForTimeout(1200); await page.screenshot({ path: `.shots/end-${info.project.name}.png` }); }
  }
  await page.getByRole("link", { name: "Go home" }).click();
  await expect(page.getByText("My stars")).toBeVisible();
  for (const path of ["/subjects", "/subjects/maths", "/rewards", "/settings"]) { await page.goto(path); await fits(page); }

  const other = await browser.newContext({ baseURL: "http://localhost:3100", viewport: page.viewportSize() });
  const t = await other.newPage();
  await staff(t, "teacher@demo.test");
  await t.getByRole("link", { name: `Class ${grade} A` }).click();
  const row = t.getByRole("row").filter({ hasText: code });
  await expect(row).toContainText(`${total - 3} / ${total}`);
  await fits(t);
  await row.getByRole("link").click();
  await expect(t.getByText("Not yet").first()).toBeVisible();
  await t.screenshot({ path: `.shots/evidence-${info.project.name}.png` });
  const address = t.url();
  const rival = await (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage();
  await staff(rival, "taal.teacher@demo.test");
  expect((await rival.goto(address))!.status()).toBe(404);
});

test("answers survive a dropped connection and are stored once", async ({ page, context }, info) => {
  const code = info.project.name === "phone" ? "303" : "203", grade = Number(code[0]);
  await student(page, code);
  const id = await activityId(grade, "maths", "MATCH"), qs = await questions(id);
  await page.goto(`/play/${id}`);
  await toGame(page);
  await context.setOffline(true);
  for (const q of qs) { await solve(page, q, "en"); await page.getByRole("button", { name: NEXT }).click(); }
  await expect(page.getByText(/Not saved yet/)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("Saved", { exact: true })).toBeVisible({ timeout: 20_000 });
  const { rows } = await db.query(`select count(*)::int n, count(distinct r.id)::int runs, bool_and(r."completedAt" is not null) done from "Attempt" a join "MissionRun" r on r.id=a."runId" join "Student" s on s.id=a."studentId" join "School" c on c.id=s."schoolId" where c.code='HIMAL' and s.code=$1`, [code]);
  expect(rows[0]).toEqual({ n: qs.length, runs: 1, done: true });
});

test("a student can leave and carry on, in Nepali", async ({ page }, info) => {
  const code = info.project.name === "phone" ? "502" : "402", grade = Number(code[0]);
  await student(page, code, "ne");
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
  await page.screenshot({ path: `.shots/home-ne-${info.project.name}.png`, fullPage: true });
  const id = await activityId(grade, "maths", "QUIZ"), qs = await questions(id);
  await page.goto(`/play/${id}`);
  await toGame(page);
  await solve(page, qs[0]!, "ne");
  await expect(page.getByText("सुरक्षित भयो")).toBeVisible();
  await page.goto("/home");
  await page.getByRole("link", { name: "अभियान जारी राख" }).click();
  await expect(page.getByText(/^प्रश्न २ \//)).toBeVisible();
  await solve(page, qs[1]!, "ne");
  await page.screenshot({ path: `.shots/quiz-ne-${info.project.name}.png` });
});

test("a teacher prints cards; the new card works and the old PIN does not", async ({ page, browser }, info) => {
  const phone = info.project.name === "phone", grade = phone ? 3 : 1, code = `${grade}01`;
  await staff(page, "teacher@demo.test");
  await page.getByRole("link", { name: `Class ${grade} A` }).click();
  await page.waitForURL("**/teacher/classes/*");
  await page.getByRole("link", { name: "Login cards" }).click();
  await page.getByRole("checkbox").nth(1).check();
  await page.getByRole("button", { name: "Make new cards (1)" }).click();
  const card = page.getByTestId("login-card");
  await expect(card).toContainText(code);
  await fits(page);
  await page.screenshot({ path: `.shots/cards-${info.project.name}.png` });
  const pin = (await card.getByTestId("pin").textContent())!;
  // Read the real QR image the way a camera would.
  const link = await card.getByRole("img", { name: "QR" }).evaluate(async (img: HTMLImageElement) => {
    const c = document.createElement("canvas"); c.width = c.height = 400; const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, 400, 400); g.drawImage(img, 0, 0, 400, 400);
    return Array.from(g.getImageData(0, 0, 400, 400).data);
  });
  const jsQR = (await import("jsqr")).default as unknown as { default?: unknown };
  const read = (typeof jsQR === "function" ? jsQR : jsQR.default) as (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null;
  const url = read(new Uint8ClampedArray(link), 400, 400)!.data;
  const kid = await (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage();
  await kid.goto(url);
  await kid.waitForURL("**/home");
  expect(kid.url()).not.toContain("#");
  const old = await (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage();
  await student(old, code, "en", pin);
  if (pin !== "1234") {
    await old.context().clearCookies();
    await old.goto("/login");
    await old.getByLabel(/School code/).fill("HIMAL"); await old.getByLabel("Student ID").fill(code); await old.getByLabel("PIN").fill("1234");
    await old.getByRole("button", { name: "Let's go" }).click();
    await expect(old.getByRole("alert").filter({ hasText: "didn't match" })).toBeVisible();
  }
});

test("each role lands on its own pages, and only those", async ({ page, request }) => {
  await page.goto("/home"); await expect(page).toHaveURL(/\/login$/);
  await page.goto("/admin"); await expect(page).toHaveURL(/\/staff\/login$/);
  await staff(page, "admin@demo.test");
  await expect(page.getByRole("heading", { name: "School overview" })).toBeVisible();
  await fits(page);
  await page.goto("/admin"); await expect(page).toHaveURL(/\/school$/);
  await page.getByRole("button", { name: "Sign out" }).click(); await page.waitForURL("**/staff/login");
  await staff(page, "super@demo.test");
  await expect(page.getByText(/Sample content/)).toBeVisible();
  await fits(page);
  await page.goto("/home"); await expect(page).toHaveURL(/\/admin$/);
  expect((await request.post("/api/play/sync", { data: {} })).status()).toBe(403);
  expect((await request.post("/api/play/sync", { data: {}, headers: { origin: "http://localhost:3100" } })).status()).toBe(401);
  expect((await request.post("/api/play/sync", { data: {}, headers: { origin: "https://evil.example" } })).status()).toBe(403);
});

test("the front page fits and switches language", async ({ page }, info) => {
  await page.goto("/");
  await fits(page);
  await page.screenshot({ path: `.shots/landing-${info.project.name}.png` });
  await page.getByRole("button", { name: "नेपाली" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("साना अभियान");
  await fits(page);
});
