/**
 * Practice mastery. Explained for teachers in docs/ASSESSMENT.md; keep the two in step.
 * Only the latest answer to each different question counts, so replaying one easy
 * question cannot raise the score.
 */
export type Evidence = { questionId: string; correct: boolean; hints: number; difficulty: number; at: Date };
export type Band = "secure" | "developing" | "support";
export type Mastery = { questions: number; score: number | null; band: Band | null };

export const RULES = { minQuestions: 4, secure: 0.75, support: 0.5, halfLifeDays: 30, hintCredit: 0.6 } as const;
const HARDER = { 1: 1, 2: 1.25, 3: 1.5 } as Record<number, number>;

export function mastery(evidence: Evidence[]): Mastery {
  const latest = new Map<string, Evidence>();
  for (const e of evidence) { const old = latest.get(e.questionId); if (!old || e.at >= old.at) latest.set(e.questionId, e); }
  const list = [...latest.values()];
  if (list.length < RULES.minQuestions) return { questions: list.length, score: null, band: null };
  const newest = Math.max(...list.map((e) => +e.at));
  let got = 0, max = 0;
  for (const e of list) {
    const age = (newest - +e.at) / 86_400_000;
    const weight = (HARDER[e.difficulty] ?? 1) * 0.5 ** (age / RULES.halfLifeDays);
    got += weight * (e.correct ? (e.hints > 0 ? RULES.hintCredit : 1) : 0);
    max += weight;
  }
  const score = got / max;
  return { questions: list.length, score, band: score >= RULES.secure ? "secure" : score >= RULES.support ? "developing" : "support" };
}

/** Average of topics that have enough evidence, or null. */
export const average = (scores: (number | null)[]) => {
  const known = scores.filter((s): s is number => s !== null);
  return known.length ? known.reduce((a, b) => a + b, 0) / known.length : null;
};

export const ATTENTION = { recent: 6, misses: 4, quietDays: 7 } as const;
export type TopicAlert = { misses: number; recent: number; priority: number };

/**
 * Should a teacher look at this child and topic? Yes when at least 4 of the last 6 answers were not
 * right first time, or when mastery is in the support band. Pass only answers since the last "resolved".
 */
export function topicAlert(answers: Evidence[], score: Mastery): TopicAlert | null {
  const recent = [...answers].sort((a, b) => +b.at - +a.at).slice(0, ATTENTION.recent);
  const misses = recent.filter((e) => !e.correct).length;
  if (misses < ATTENTION.misses && !(score.band === "support" && misses > 0)) return null;
  return { misses, recent: recent.length, priority: misses * 10 + Math.round((1 - (score.score ?? 0.5)) * 10) };
}
