import type { Response } from "@/lib/grading";
import type { Lang } from "@/lib/i18n";
/** A template gets content and reports back. It knows nothing about accounts, saving or scoring. */
export type GameProps<P> = {
  payload: P;
  lang: Lang;
  subjectKey: string;
  /** The child's first answer. Called once. */
  onFirst: (r: Response) => void;
  /** An answer that needs another try. `stuck` offers the solution. */
  onMiss: (stuck: boolean) => void;
  onSolved: () => void;
};
export function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  // Never show an "order" or "pairs" game already solved.
  if (n > 1 && a.every((v, i) => v === i)) a.push(a.shift()!);
  return a;
}
