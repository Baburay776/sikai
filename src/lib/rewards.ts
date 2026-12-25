/** Everyone who finishes earns a star. 50% right first time earns two, 80% earns three. */
export function starsFor(firstTryCorrect: number, total: number): 1 | 2 | 3 {
  const share = total === 0 ? 0 : firstTryCorrect / total;
  return share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
}

/** Days in a row with a finished mission. Today not being done yet does not break the streak. */
export function streak(days: Iterable<number>, today: number): number {
  const set = new Set(days);
  let day = set.has(today) ? today : today - 1;
  let n = 0;
  while (set.has(day)) (n++, day--);
  return n;
}

export type RewardFacts = { missions: number; subjectsTried: number; subjectsTotal: number; stars: number; perfect: number; bestStreak: number };
export const BADGES = [
  { key: "first", icon: "flag", need: 1, have: (f: RewardFacts) => f.missions },
  { key: "five", icon: "path", need: 5, have: (f: RewardFacts) => f.missions },
  { key: "perfect", icon: "gem", need: 1, have: (f: RewardFacts) => f.perfect },
  { key: "explorer", icon: "compass", need: 0, have: (f: RewardFacts) => f.subjectsTried }, // need = every subject
  { key: "stars20", icon: "stars", need: 20, have: (f: RewardFacts) => f.stars },
  { key: "streak3", icon: "sun", need: 3, have: (f: RewardFacts) => f.bestStreak },
] as const;
export type BadgeKey = (typeof BADGES)[number]["key"];

export function badges(f: RewardFacts) {
  return BADGES.map((b) => {
    const need = b.key === "explorer" ? Math.max(1, f.subjectsTotal) : b.need;
    const have = Math.min(need, b.have(f));
    return { key: b.key, icon: b.icon, need, have, earned: have >= need };
  });
}

export function bestStreak(days: Iterable<number>): number {
  const set = new Set(days);
  let best = 0;
  for (const d of set) if (!set.has(d - 1)) {
    let n = 1;
    while (set.has(d + n)) n++;
    best = Math.max(best, n);
  }
  return best;
}
