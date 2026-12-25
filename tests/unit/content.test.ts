import { expect, it } from "vitest";
import { topics } from "@/content";
import { SUBJECTS } from "@/content/dsl";
import { lessonSchema, payloadSchema } from "@/lib/content-schema";

const count = (t: (typeof topics)[number]) => t.activities.reduce((n, a) => n + a.questions.length, 0);

it("is all valid, with one kind of question per activity", () => {
  for (const t of topics) {
    expect(lessonSchema.safeParse(t.lesson).success, t.key).toBe(true);
    expect(SUBJECTS[t.subject], t.key).toBeDefined();
    for (const a of t.activities) {
      expect(new Set(a.questions.map((q) => q.payload.kind)).size, `${t.key} ${a.name[0]}`).toBe(1);
      for (const q of a.questions) {
        const r = payloadSchema.safeParse(q.payload);
        expect(r.success, `${t.key}: ${JSON.stringify(q.payload.prompt)} ${r.error?.message ?? ""}`).toBe(true);
        expect(t.objectives[q.objective], t.key).toBeDefined();
      }
    }
  }
});
it("covers every subject of every class", () => {
  const early = ["nepali", "english", "maths", "serofero"], later = ["nepali", "english", "maths", "science", "social", "health"];
  for (let g = 1; g <= 5; g++)
    expect([...new Set(topics.filter((t) => t.grade === g).map((t) => t.subject))].sort()).toEqual([...(g <= 3 ? early : later)].sort());
});
it("has at least 15 questions in six topics, and 5 in the rest", () => {
  const sizes = topics.map(count);
  console.log(sizes.reduce((a, b) => a + b, 0), "questions", sizes.join(" "));
  expect(sizes.filter((n) => n >= 15).length).toBeGreaterThanOrEqual(6);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(5);
});
it("gets the arithmetic right wherever it can be checked", () => {
  let checked = 0;
  for (const t of topics) for (const a of t.activities) for (const { payload: p } of a.questions) {
    if (p.kind === "choice") {
      const right = p.options[p.answer]!.text, v = p.visual;
      if (typeof p.prompt === "string" && /^\d+ × \d+ = \?$/.test(p.prompt)) {
        const [x, y] = p.prompt.match(/\d+/g)!.map(Number); expect(Number(right)).toBe(x! * y!); checked++;
      }
      if (v?.type === "pic" && v.count && /^\d+$/.test(String(right)) && JSON.stringify(p.prompt).includes("How many") && !JSON.stringify(p.prompt).includes("legs")) { expect(Number(right)).toBe(v.count); checked++; }
      if (v?.type === "groups" && /^\d+$/.test(String(right))) { expect(Number(right)).toBe(v.groups * v.each); checked++; }
      if (v?.type === "blocks" && JSON.stringify(p.prompt).includes("What number")) { expect(Number(right)).toBe(v.tens * 10 + v.ones); checked++; }
      if (v?.type === "fraction") { expect(right).toBe(`${v.n}/${v.d}`); checked++; }
      if (v?.type === "grid" && !JSON.stringify(p.prompt).includes("perimeter")) { expect(Number(right)).toBe(v.w * v.h); checked++; }
    }
    if (p.kind === "pairs") for (const { left: { visual: v }, right: { text } } of p.pairs) {
      if (v?.type === "blocks") { expect(Number(text)).toBe(v.tens * 10 + v.ones); checked++; }
      if (v?.type === "groups") { expect(Number(text)).toBe(v.groups * v.each); checked++; }
      if (v?.type === "grid") { expect(Number(text)).toBe(v.w * v.h); checked++; }
      if (v?.type === "fraction") { expect(text).toBe(`${v.n}/${v.d}`); checked++; }
    }
  }
  expect(checked).toBeGreaterThan(30);
});
