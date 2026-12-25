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
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_INTERNET|ERR_FAILED|Failed to fetch/.test(m.text())) problems.push(m.text()); });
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
const fits = async (page: Page) => {
  const over = await page.evaluate(() => [...document.querySelectorAll("main .card, main input, main select, main button")].filter((e) => { const r = e.getBoundingClientRect(), box = e.closest(".overflow-x-auto"); return r.width > 0 && !(box && box !== e) && (r.right > innerWidth - 8 || r.left < 0); }).map((e) => (e.textContent || e.getAttribute("name") || e.tagName).slice(0, 40)));
  expect(over, "cut off at the edge on " + page.url()).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "sideways scroll on " + page.url()).toBeLessThanOrEqual(0);
};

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
/** Answers whichever question is showing: the order adapts to how the child is doing. */
async function solveNext(page: Page, qs: Row[], lang: Lang, mistake = false) {
  const id = await page.locator("[data-question]").getAttribute("data-question");
  await solve(page, qs.find((q) => q.id === id)!, lang, mistake);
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
    for (const i of qs.keys()) {
      if (i === 0) await page.screenshot({ path: `.shots/${template}-${info.project.name}.png`, fullPage: true });
      await fits(page);
      await solveNext(page, qs, "en", i === 0);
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
  await t.goto("/teacher/classes");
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
  for (const _ of qs) { await solveNext(page, qs, "en"); await page.getByRole("button", { name: NEXT }).click(); }
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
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
  await solveNext(page, qs, "ne");
  await expect(page.getByText("सुरक्षित भयो")).toBeVisible();
  await page.goto("/home");
  await page.getByRole("link", { name: "अभियान जारी राख" }).click();
  await expect(page.getByText(/^प्रश्न २ \//)).toBeVisible();
  await solveNext(page, qs, "ne");
  await page.screenshot({ path: `.shots/quiz-ne-${info.project.name}.png` });
});

test("a teacher prints cards; the new card works and the old PIN does not", async ({ page, browser }, info) => {
  const phone = info.project.name === "phone", grade = phone ? 3 : 1, code = `${grade}01`;
  await staff(page, "teacher@demo.test");
  await page.goto("/teacher/classes");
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
  await page.goto("/school"); if (await page.getByText("More", { exact: true }).isVisible()) await page.getByText("More", { exact: true }).click(); await page.getByRole("button", { name: "Sign out" }).filter({ visible: true }).click(); await page.waitForURL("**/staff/login");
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

const stored = async (code: string) => (await db.query(`select count(*)::int n, count(distinct a."questionId")::int questions, count(distinct r.id)::int runs, coalesce(bool_and(r."completedAt" is not null), false) done from "Attempt" a join "MissionRun" r on r.id=a."runId" join "Student" s on s.id=a."studentId" join "School" c on c.id=s."schoolId" where c.code='HIMAL' and s.code=$1`, [code])).rows[0];
async function offlineReady(page: Page) {
  await page.goto("/settings");
  await expect(page.getByText("Ready to play without internet")).toBeVisible({ timeout: 20_000 });
}

test("offline mission syncs once; the teacher follows up, approves a mark and prints it", async ({ page, context, browser }, info) => {
  test.setTimeout(90_000);
  const phone = info.project.name === "phone", code = phone ? "201" : "102", grade = Number(code[0]), n = info.project.name;
  const name = (await db.query(`select s.name from "Student" s join "School" c on c.id=s."schoolId" where c.code='HIMAL' and s.code=$1`, [code])).rows[0].name as string;
  await student(page, code);
  await offlineReady(page);
  await fits(page);
  await page.screenshot({ path: `.shots/settings-${n}.png`, fullPage: true });
  await context.setOffline(true);
  await page.goto("/home").catch(() => {}); // answered by the phone itself
  await expect(page.getByText("No internet, but you can still play!")).toBeVisible();
  await fits(page);
  await page.screenshot({ path: `.shots/offline-${n}.png`, fullPage: true });
  const id = await activityId(grade, "maths", "QUIZ"), qs = await questions(id);
  await page.locator(`a[href="/offline?play=${id}"]`).click();
  await toGame(page);
  for (const [i] of qs.entries()) {
    await solveNext(page, qs, "en", true);
    await expect(page.getByText(/Saved on this device/)).toBeVisible();
    if (i === 1) { await page.reload(); continue; } // closed and opened again, still offline
    await page.getByRole("button", { name: NEXT }).click();
  }
  await expect(page.getByRole("heading", { name: "Mission complete!" })).toBeVisible();
  await page.getByRole("link", { name: "Go home" }).click();
  await expect(page.getByText(`${qs.length} answers waiting to be sent`)).toBeVisible();
  expect((await stored(code)).n).toBe(0);
  await context.setOffline(false);
  await expect(page.getByText("You're back online!")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("link", { name: "Go home" }).click();
  await page.waitForURL("**/home");
  expect(await stored(code)).toEqual({ n: qs.length, questions: qs.length, runs: 1, done: true });

  const t = await (await browser.newContext({ baseURL: "http://localhost:3100", viewport: page.viewportSize() })).newPage();
  await staff(t, "teacher@demo.test");
  await expect(t.getByRole("heading", { name: /Good (morning|afternoon|evening)/ })).toBeVisible();
  await expect(t.getByRole("img", { name: "Answers right first time, by day" })).toBeVisible();
  await fits(t);
  await t.screenshot({ path: `.shots/dashboard-${n}.png`, fullPage: true });
  await t.getByRole("link", { name: "View attention queue" }).click();
  const alert = t.getByTestId("alert").filter({ hasText: name });
  await expect(alert).toContainText("were not right the first time");
  await fits(t);
  await t.screenshot({ path: `.shots/attention-${n}.png`, fullPage: true });
  await alert.getByRole("button", { name: /^Give/ }).click();
  await expect(alert.getByText(/first in the student's missions/)).toBeVisible();
  await alert.getByLabel("Note what you did").fill("Worked with counting sticks");
  await alert.getByRole("button", { name: "Save note" }).click();
  await expect(alert.getByText("Worked with counting sticks")).toBeVisible();
  await alert.getByRole("button", { name: "Mark as resolved" }).click();
  await expect(alert).toHaveCount(0);
  await page.goto("/home");
  await expect(page.getByText("From your teacher")).toBeVisible();

  const cls = (await db.query(`select e."classId" id from "Enrollment" e join "Student" s on s.id=e."studentId" join "School" c on c.id=s."schoolId" where c.code='HIMAL' and s.code=$1`, [code])).rows[0].id;
  await t.goto(`/teacher/marks?class=${cls}`);
  await t.getByLabel("What was assessed").fill(`Reading aloud ${n}`);
  await t.getByLabel("Type").selectOption("ORAL");
  await t.getByLabel(name, { exact: true }).fill("7.5");
  await t.getByRole("button", { name: "Save as draft" }).click();
  const mark = t.getByTestId("mark").filter({ hasText: `Reading aloud ${n}` });
  await expect(mark).toContainText("Draft");
  const report = `/teacher/reports/print?class=${cls}&term=1`;
  await t.goto(report);
  await expect(t.getByText(`Reading aloud ${n}`)).toHaveCount(0); // drafts stay off reports
  await t.goto(`/teacher/marks?class=${cls}`);
  await mark.getByRole("button", { name: "Change" }).click();
  await mark.getByLabel("Score").fill("8"); await mark.getByLabel("Reason for the change").fill("Heard again");
  await mark.getByRole("button", { name: "Save" }).click();
  await expect(mark).toContainText("Changed from 7.5 to 8: Heard again");
  await mark.getByRole("button", { name: "Approve" }).click();
  await expect(mark).toContainText("Approved");
  await fits(t);
  await t.screenshot({ path: `.shots/marks-${n}.png`, fullPage: true });
  await t.goto(report);
  await expect(t.getByTestId("report").filter({ hasText: name })).toContainText("8 / 10");
  await t.screenshot({ path: `.shots/report-${n}.png` });
  const csv = await t.request.get(`/teacher/reports/csv?class=${cls}&kind=marks`);
  expect(await csv.text()).toContain(`Reading aloud ${n},8,10,Approved`);
  if (!phone) { await t.getByRole("link", { name: "Reports" }).first().click(); await t.context().addCookies([{ name: "sikai_lang", value: "ne", url: "http://localhost:3100" }]); await t.goto(report); await t.pdf({ path: ".shots/report-ne.pdf", format: "A4", printBackground: true }); }

  const rival = await (await browser.newContext({ baseURL: "http://localhost:3100" })).newPage();
  await staff(rival, "taal.teacher@demo.test");
  for (const path of [report, `/teacher/reports/csv?class=${cls}&kind=progress`, `/teacher/classes/${cls}/import`]) expect((await rival.request.get(path)).status(), path).toBe(404);
});

test("on a shared phone, unsent answers wait for the child who gave them", async ({ page, context }, info) => {
  const [mine, friend] = info.project.name === "phone" ? ["501", "503"] : ["401", "403"], grade = Number(mine![0]);
  await student(page, mine!);
  await offlineReady(page);
  const id = await activityId(grade, "maths", "QUIZ"), qs = await questions(id);
  await context.setOffline(true);
  await page.goto(`/play/${id}`).catch(() => {});
  await toGame(page);
  await solveNext(page, qs, "en");
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  await page.goto("/home").catch(() => {});
  await page.getByRole("button", { name: /^Not / }).click();
  await expect(page.getByText(/1 answers are not sent yet/)).toBeVisible();
  await page.getByRole("button", { name: "Sign out anyway" }).click();
  await expect(page.getByText(/Connect to the internet and sign in once/)).toBeVisible();
  await context.setOffline(false);
  await page.goto("/home");
  await page.waitForURL("**/login"); // the sign-out made offline is finished now
  await student(page, friend!);
  await page.waitForTimeout(1500);
  expect((await stored(mine!)).n + (await stored(friend!)).n).toBe(0);
  await context.clearCookies();
  await student(page, mine!);
  await expect.poll(async () => (await stored(mine!)).n).toBe(1);
  expect((await stored(friend!)).n).toBe(0);
});

test("a teacher adds students from a list and every page fits in both languages", async ({ page }, info) => {
  await staff(page, "teacher2@demo.test");
  await page.goto("/teacher/classes");
  await page.getByRole("link", { name: "Class 4 A" }).click();
  await page.getByRole("link", { name: "Add students" }).click();
  const made = `Test ${info.project.name}`;
  await page.getByLabel("Student list").fill(`name,id\n${made},\nClash,401`);
  await page.getByRole("button", { name: "Add 2 students" }).click();
  await expect(page.getByText(/Nothing was added.*401/)).toBeVisible();
  await page.getByLabel("Student list").fill(`name,id\n${made},`);
  await page.getByRole("button", { name: "Add 1 students" }).click();
  await expect(page.getByText(/students added/)).toBeVisible();
  await page.goto("/teacher/students?q=" + encodeURIComponent(made));
  await expect(page.getByRole("main").getByRole("link", { name: new RegExp(made) })).toBeVisible();
  await page.goto("/teacher/activities");
  await page.getByRole("button", { name: "Give", exact: true }).first().click();
  await expect(page.getByRole("button", { name: /^Give to \d+ students/ })).toBeEnabled();
  for (const lang of ["en", "ne"]) {
    await page.context().addCookies([{ name: "sikai_lang", value: lang, url: "http://localhost:3100" }]);
    for (const path of ["", "/classes", "/students", "/activities", "/attention", "/marks", "/reports"]) { await page.goto(`/teacher${path}`); await fits(page); if (path === "" || path === "/activities") await page.screenshot({ path: `.shots/t${path.slice(1)}-${lang}-${info.project.name}.png`, fullPage: true }); }
    await page.goto("/help"); await fits(page);
  }
});
