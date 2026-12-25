/**
 * Which question next? Two misses in a row bring the easiest one left; two right in a row bring
 * the hardest. Otherwise the written order is kept. Every question is still asked.
 */
export function nextQuestion<T extends { difficulty: number }>(left: T[], results: boolean[]): T | undefined {
  const [b, a] = results.slice(-2);
  if (left.length < 2 || results.length < 2 || a !== b) return left[0];
  return left.reduce((best, q) => (a ? q.difficulty > best.difficulty : q.difficulty < best.difficulty) ? q : best);
}
