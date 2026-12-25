import type { Face, Payload, Text, Visual } from "@/lib/content-schema";

/**
 * Short forms for writing starter content.
 * A pair is [English, Nepali]. A plain string is the same in both languages.
 * In `ask`, the FIRST option is the right one; games shuffle options on screen.
 */
export type Bi = string | [string, string];
type F = Bi | Visual;
type Extra = { d?: 1 | 2 | 3; v?: Visual; o?: number; why?: Bi };
export type Q = { payload: Payload; difficulty: number; objective: number };

const t = (b: Bi): Text => (typeof b === "string" ? b : { en: b[0], ne: b[1] });
const face = (f: F): Face => (typeof f === "string" || Array.isArray(f) ? { text: t(f) } : { visual: f });
const base = (prompt: Bi, hint: Bi, x: Extra) => ({
  prompt: t(prompt), hint: t(hint), ...(x.v && { visual: x.v }), ...(x.why && { explain: t(x.why) }),
});
const q = (payload: Payload, x: Extra): Q => ({ payload, difficulty: x.d ?? 1, objective: x.o ?? 0 });

export const ask = (prompt: Bi, options: F[], hint: Bi, x: Extra = {}) =>
  q({ kind: "choice", ...base(prompt, hint, x), options: options.map(face), answer: 0 }, x);
export const match = (prompt: Bi, pairs: [F, F][], hint: Bi, x: Extra = {}) =>
  q({ kind: "pairs", ...base(prompt, hint, x), pairs: pairs.map(([l, r]) => ({ left: face(l), right: face(r) })) }, x);
export const order = (prompt: Bi, items: F[], hint: Bi, x: Extra = {}) =>
  q({ kind: "order", ...base(prompt, hint, x), items: items.map(face) }, x);

export const pic = (name: Extract<Visual, { type: "pic" }>["name"], count?: number): Visual => ({ type: "pic", name, ...(count && { count }) });
export const blocks = (tens: number, ones: number): Visual => ({ type: "blocks", tens, ones });
export const groups = (name: Extract<Visual, { type: "pic" }>["name"], g: number, each: number): Visual => ({ type: "groups", name, groups: g, each });
export const frac = (n: number, d: number): Visual => ({ type: "fraction", n, d });
export const grid = (w: number, h: number): Visual => ({ type: "grid", w, h });
export const big = (b: Bi): Visual => ({ type: "big", text: t(b) });
export const shape = (name: Extract<Visual, { type: "shape" }>["name"]): Visual => ({ type: "shape", name });
export const row = (...names: Extract<Visual, { type: "pic" }>["name"][]): Visual => ({ type: "row", names });
export const slide = (visual: Visual, b: Bi) => ({ visual, text: t(b) });

export type ActivitySeed = { name: [string, string]; questions: Q[] };
export type TopicSeed = {
  key: string; grade: number; subject: string; unit: [string, string]; name: [string, string];
  objectives: [string, string][]; lesson: ReturnType<typeof slide>[]; activities: ActivitySeed[]; requires?: string[];
};
export const SUBJECTS: Record<string, { name: [string, string]; position: number }> = {
  nepali: { name: ["Nepali", "नेपाली"], position: 1 },
  english: { name: ["English", "अङ्ग्रेजी"], position: 2 },
  maths: { name: ["Mathematics", "गणित"], position: 3 },
  serofero: { name: ["Our Surroundings", "हाम्रो सेरोफेरो"], position: 4 },
  science: { name: ["Science", "विज्ञान"], position: 5 },
  social: { name: ["Social Studies", "सामाजिक अध्ययन"], position: 6 },
  health: { name: ["Health and Creative Arts", "स्वास्थ्य तथा सिर्जनात्मक कला"], position: 7 },
};
