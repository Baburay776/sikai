export type MissionCandidate = { id: string; subjectKey: string; lastDoneDay: number | null; firstDoneDay: number | null };

/**
 * Today's missions: one new activity from each of a few subjects, starting with a different
 * subject every day. The list stays the same all day, so finished missions can be ticked off.
 * `candidates` must be in curriculum order. When nothing new is left, the longest-untouched
 * activities come back for revision.
 */
export function pickMissions<T extends MissionCandidate>(candidates: T[], today: number, count = 3): T[] {
  const isNew = (c: T) => c.firstDoneDay === null || c.firstDoneDay >= today;
  const subjects = [...new Set(candidates.map((c) => c.subjectKey))];
  const turn = subjects.length ? today % subjects.length : 0;
  const rotated = [...subjects.slice(turn), ...subjects.slice(0, turn)];
  const queues = rotated.map((s) => candidates.filter((c) => c.subjectKey === s && isNew(c)));
  const picked: T[] = [];
  for (let round = 0; picked.length < count && queues.some((q) => q[round]); round++)
    for (const q of queues) if (q[round] && picked.length < count) picked.push(q[round]!);
  if (picked.length < count) {
    // Judge "longest untouched" by first completion so replaying one today does not reshuffle the list.
    const old = candidates.filter((c) => !picked.includes(c)).sort((a, b) => a.firstDoneDay! - b.firstDoneDay!);
    picked.push(...old.slice(0, count - picked.length));
  }
  return picked;
}
