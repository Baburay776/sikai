import { describe, expect, it } from "vitest";
import { isCorrect } from "@/lib/grading";
import { payloadSchema, type Payload } from "@/lib/content-schema";
import { badges, bestStreak, starsFor, streak } from "@/lib/rewards";
import { pickMissions } from "@/lib/missions";
import { adDate, bsDate, nepalDay, toBs } from "@/lib/dates";
import { say, translator } from "@/lib/i18n";
import { messages } from "@/lib/messages";
import { newId } from "@/lib/id";

const base = { prompt: "p", hint: "h" };
const choice: Payload = { kind: "choice", ...base, options: [{ text: "a" }, { text: "b" }], answer: 1 };
const pairs: Payload = { kind: "pairs", ...base, pairs: [1, 2, 3].map((n) => ({ left: { text: `${n}` }, right: { text: `x${n}` } })) };
const order: Payload = { kind: "order", ...base, items: [{ text: "1" }, { text: "2" }, { text: "3" }] };

describe("grading", () => {
  it("grades a choice", () => {
    expect(isCorrect(choice, { kind: "choice", choice: 1 })).toBe(true);
    expect(isCorrect(choice, { kind: "choice", choice: 0 })).toBe(false);
  });
  it("counts only the first partner tried for each card", () => {
    expect(isCorrect(pairs, { kind: "pairs", moves: [[2, 2], [0, 0], [1, 1]] })).toBe(true);
    expect(isCorrect(pairs, { kind: "pairs", moves: [[0, 1], [0, 0], [1, 1], [2, 2]] })).toBe(false);
    expect(isCorrect(pairs, { kind: "pairs", moves: [[0, 0]] })).toBe(false);
  });
  it("needs the whole order", () => {
    expect(isCorrect(order, { kind: "order", order: [0, 1, 2] })).toBe(true);
    expect(isCorrect(order, { kind: "order", order: [0, 1] })).toBe(false);
    expect(isCorrect(order, { kind: "order", order: [1, 0, 2] })).toBe(false);
  });
  it("rejects an answer of the wrong kind", () => expect(isCorrect(choice, { kind: "order", order: [1] })).toBe(false));
});

describe("content validation", () => {
  it("rejects an answer outside the options and repeated options", () => {
    expect(payloadSchema.safeParse({ ...choice, answer: 2 }).success).toBe(false);
    expect(payloadSchema.safeParse({ ...choice, options: [{ text: "a" }, { text: "a" }] }).success).toBe(false);
  });
});

describe("rewards", () => {
  it("always gives a star for finishing", () => {
    expect([starsFor(0, 5), starsFor(2, 5), starsFor(3, 5), starsFor(4, 5), starsFor(5, 5)]).toEqual([1, 1, 2, 3, 3]);
  });
  it("keeps a streak alive until a whole day is missed", () => {
    expect(streak([8, 9, 10], 10)).toBe(3);
    expect(streak([8, 9], 10)).toBe(2);
    expect(streak([8], 10)).toBe(0);
    expect(bestStreak([1, 2, 3, 7, 8])).toBe(3);
  });
  it("earns nothing before playing", () => {
    expect(badges({ missions: 0, subjectsTried: 0, subjectsTotal: 0, stars: 0, perfect: 0, bestStreak: 0 }).some((b) => b.earned)).toBe(false);
  });
});

describe("missions", () => {
  const c = (id: string, subjectKey: string, day: number | null = null) => ({ id, subjectKey, firstDoneDay: day, lastDoneDay: day });
  const all = [c("m1", "maths"), c("m2", "maths"), c("n1", "nepali"), c("e1", "english"), c("s1", "science")];
  const ids = (x: { id: string }[]) => x.map((m) => m.id);
  it("mixes subjects and rotates daily", () => {
    expect(ids(pickMissions(all, 0))).toEqual(["m1", "n1", "e1"]);
    expect(ids(pickMissions(all, 1))).toEqual(["n1", "e1", "s1"]);
  });
  it("does not change when a mission is finished today", () => {
    const after = all.map((m) => (m.id === "m1" ? c("m1", "maths", 100) : m));
    expect(ids(pickMissions(after, 100))).toEqual(ids(pickMissions(all, 100)));
  });
  it("moves on the next day, and revises the oldest when all are done", () => {
    expect(ids(pickMissions([c("m1", "maths", 3), c("m2", "maths")], 4, 1))).toEqual(["m2"]);
    expect(ids(pickMissions([c("a", "x", 5), c("b", "x", 2), c("c", "x", 9)], 20, 2))).toEqual(["b", "a"]);
    expect(pickMissions([], 1)).toEqual([]);
  });
});

describe("dates", () => {
  it("converts known Nepali new years", () => {
    expect(toBs(new Date("2024-04-13T06:00:00Z"))).toEqual({ year: 2081, month: 1, day: 1 });
    expect(toBs(new Date("2025-04-14T06:00:00Z"))).toEqual({ year: 2082, month: 1, day: 1 });
  });
  it("changes day at midnight in Nepal, not UTC", () => {
    const before = new Date("2025-04-13T18:14:00Z"), after = new Date("2025-04-13T18:15:00Z");
    expect(nepalDay(after) - nepalDay(before)).toBe(1);
    expect(toBs(after).year - toBs(before).year).toBe(1);
  });
  it("formats both calendars in both languages", () => {
    const d = new Date("2025-04-14T06:00:00Z");
    expect(bsDate(d, "en")).toBe("1 Baisakh 2082");
    expect(bsDate(d, "ne")).toBe("१ वैशाख २०८२");
    expect(adDate(d, "ne")).toBe("१४ अप्रिल २०२५");
  });
});

describe("language", () => {
  it("uses Devanagari digits in Nepali, but not inside English lessons", () => {
    expect(say("3 + 4", "ne", "maths")).toBe("३ + ४");
    expect(say("3 cats", "ne", "english")).toBe("3 cats");
    expect(translator("ne")("questionOf", { n: 2, total: 5 })).toBe("प्रश्न २ / ५");
  });
  it("has matching placeholders in both languages", () => {
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, [en, ne]] of Object.entries(messages)) expect(names(ne), key).toEqual(names(en));
  });
});

it("makes valid, distinct ids", () => {
  expect(newId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(newId()).not.toBe(newId());
});
