import { describe, expect, it } from "vitest";
import { average, mastery, topicAlert, type Evidence } from "@/lib/mastery";
import { nextQuestion } from "@/lib/adapt";
import { parseCsv, readStudents, toCsv } from "@/lib/csv";

const ev = (questionId: string, correct: boolean, x: Partial<Evidence> & { day?: number } = {}): Evidence => ({ questionId, correct, hints: 0, difficulty: 1, at: new Date(Date.UTC(2026, 0, x.day ?? 1)), ...x });

describe("mastery", () => {
  it("says there is not enough evidence below four different questions", () => {
    expect(mastery([])).toEqual({ questions: 0, score: null, band: null });
    expect(mastery([ev("a", true), ev("a", true), ev("a", true), ev("a", true), ev("b", true)]).score).toBeNull();
  });
  it("uses the latest answer to each question", () => {
    const early = ["a", "b", "c", "d"].map((q) => ev(q, false));
    expect(mastery(early)).toMatchObject({ score: 0, band: "support" });
    expect(mastery([...early, ...["a", "b", "c", "d"].map((q) => ev(q, true, { day: 2 }))])).toMatchObject({ score: 1, band: "secure" });
  });
  it("gives harder questions more weight and hinted answers less credit", () => {
    const mixed = (hard: boolean) => mastery([ev("a", hard, { difficulty: 3 }), ev("b", !hard), ev("c", true), ev("d", false)]).score!;
    expect(mixed(true)).toBeGreaterThan(mixed(false));
    expect(mastery(["a", "b", "c", "d"].map((q) => ev(q, true, { hints: 1 }))).score).toBeCloseTo(0.6);
  });
  it("gives recent answers more weight", () => {
    const s = (recentRight: boolean) => mastery([ev("a", !recentRight), ev("b", !recentRight), ev("c", recentRight, { day: 31 }), ev("d", recentRight, { day: 31 })]).score!;
    expect(s(true)).toBeCloseTo(2 / 3);
    expect(s(false)).toBeCloseTo(1 / 3);
  });
  it("averages only what is known", () => { expect(average([1, null, 0.5])).toBe(0.75); expect(average([null])).toBeNull(); });
});

describe("attention", () => {
  const run = (pattern: string) => { const e = [...pattern].map((c, i) => ev(`q${i}`, c === "1", { day: i + 1 })); return topicAlert(e, mastery(e)); };
  it("asks for help after four misses in the last six", () => expect(run("110000")).toMatchObject({ misses: 4, recent: 6 }));
  it("stays quiet for a couple of slips, or too little evidence", () => { expect(run("110110")).toBeNull(); expect(run("00")).toBeNull(); });
  it("looks only at the latest six", () => expect(run("0000111111")).toBeNull());
});

describe("adapting", () => {
  const qs = [2, 1, 3].map((difficulty) => ({ difficulty }));
  it("eases off after two misses and stretches after two right", () => {
    expect(nextQuestion(qs, [false, false])!.difficulty).toBe(1);
    expect(nextQuestion(qs, [false, true, true])!.difficulty).toBe(3);
    expect(nextQuestion(qs, [true, false])!.difficulty).toBe(2);
    expect(nextQuestion(qs, [])!.difficulty).toBe(2);
    expect(nextQuestion([], [])).toBeUndefined();
  });
});

describe("CSV", () => {
  it("reads quotes, Excel marks and both line endings", () => expect(parseCsv('\uFEFFname,id\r\n"Rai, Sita",1\n\n"a ""b""",2')).toEqual([["name", "id"], ["Rai, Sita", "1"], ['a "b"', "2"]]));
  it("reads students in Nepali and points at bad lines", () => {
    expect(readStudents("नाम,आईडी\nसीता राई,१२\nराम,")).toEqual({ students: [{ name: "सीता राई", code: "12" }, { name: "राम", code: null }], errors: [] });
    expect(readStudents("name\nA,1\n,2\nB,1\nC,!!").errors).toEqual([{ line: 3, problem: "name" }, { line: 4, problem: "repeat" }, { line: 5, problem: "code" }]);
  });
  it("defuses formulas but keeps negative numbers", () => expect(toCsv([["=1+1", -2, null, "क,ख"]])).toBe('\uFEFF\'=1+1,-2,,"क,ख"\r\n'));
});
