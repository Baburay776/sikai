import type { OfflinePack, PlayActivity, SyncBody } from "@/server/play";
import { nepalDay } from "./dates";
import { starsFor } from "./rewards";
import { change, read, readAll } from "./store";

/**
 * Answers are written to the device first and sent afterwards. Each run and answer has an ID made on
 * the device, so sending one twice stores it once. Answers belong to the child who gave them: on a
 * shared phone they wait until that child signs in again.
 */
export type Run = Pick<SyncBody, "studentId" | "runId" | "activityId" | "startedAt">;
type Waiting = SyncBody & { refused?: boolean };
type Progress = { activityId: string; runId: string | null; startedAt: string; answered: { questionId: string; correct: boolean }[]; done: { day: number; stars: number } | null };
export type Sent = "ok" | "waiting" | "signed-out" | "refused";

const CHANGED = "sikai-outbox";
const tell = () => window.dispatchEvent(new Event(CHANGED));
export const onOutbox = (fn: () => void) => { window.addEventListener(CHANGED, fn); return () => window.removeEventListener(CHANGED, fn); };
const progressKey = (studentId: string, activityId: string) => `run/${studentId}/${activityId}`;

export async function saveAnswer(run: Run, answer: SyncBody["attempts"][number], correct: boolean) {
  await change<Waiting>(`out/${run.runId}`, (o) => ({ ...(o ?? { ...run, finished: false, attempts: [] }), attempts: [...(o?.attempts ?? []), answer] }));
  await change<Progress>(progressKey(run.studentId, run.activityId), (p) => ({ activityId: run.activityId, runId: run.runId, startedAt: run.startedAt, done: p?.done ?? null, answered: [...(p?.runId === run.runId ? p.answered : []), { questionId: answer.questionId, correct }] }));
  tell();
}
export async function saveFinish(run: Run, right: number, total: number) {
  await change<Waiting>(`out/${run.runId}`, (o) => ({ ...(o ?? { ...run, attempts: [] }), finished: true }));
  await change<Progress>(progressKey(run.studentId, run.activityId), (p) => ({ activityId: run.activityId, runId: null, startedAt: run.startedAt, answered: [], done: { day: nepalDay(new Date()), stars: Math.max(p?.done?.stars ?? 0, starsFor(right, total)) } }));
  tell();
}
export async function waitingCount(studentId: string) {
  return (await readAll<Waiting>("out/")).filter((o) => o.studentId === studentId && !o.refused).reduce((n, o) => n + o.attempts.length, 0);
}
export async function progressOf(studentId: string) {
  return new Map((await readAll<Progress>(`run/${studentId}/`)).map((p) => [p.activityId, p]));
}
/** Where to carry on. Unsent answers on this device are newer than what the server knows. */
export async function resumeFor(studentId: string, activity: PlayActivity, offline: boolean): Promise<PlayActivity["resume"]> {
  const p = await read<Progress>(progressKey(studentId, activity.id)), server = activity.resume;
  if (!p) return server;
  if (!p.runId) return offline ? null : server;
  if (server?.runId === p.runId) return { runId: p.runId, answered: [...server.answered, ...p.answered.filter((a) => !server.answered.some((b) => b.questionId === a.questionId))] };
  return offline || (await read(`out/${p.runId}`)) ? { runId: p.runId, answered: p.answered } : server;
}

async function post(o: Waiting): Promise<{ sent: Sent; ids: Set<string>; end: boolean }> {
  const attempts = o.attempts.slice(0, 50), end = o.finished && attempts.length === o.attempts.length, ids = new Set(attempts.map((a) => a.id));
  const { studentId, runId, activityId, startedAt } = o;
  try {
    const res = await fetch("/api/play/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ studentId, runId, activityId, startedAt, finished: end, attempts }), signal: AbortSignal.timeout(15_000) });
    // 409: another child is signed in here now. Keep the answers for their owner.
    return { ids, end, sent: res.ok ? "ok" : res.status === 401 || res.status === 409 ? "signed-out" : res.status >= 500 || res.status === 429 || res.status === 408 ? "waiting" : "refused" };
  } catch { return { ids, end, sent: "waiting" }; }
}
async function sendAll(studentId: string): Promise<Sent> {
  let result: Sent = "ok";
  for (const { runId } of (await readAll<Waiting>("out/")).filter((o) => o.studentId === studentId && !o.refused)) {
    const key = `out/${runId}`;
    for (let o = await read<Waiting>(key); o && !o.refused; o = await read<Waiting>(key)) {
      const { sent, ids, end } = await post(o);
      if (sent === "waiting" || sent === "signed-out") return sent;
      if (sent === "refused") { result = "refused"; await change<Waiting>(key, (x) => x && { ...x, refused: true }); }
      else await change<Waiting>(key, (x) => { if (!x) return; const attempts = x.attempts.filter((a) => !ids.has(a.id)); return attempts.length || (x.finished && !end) ? { ...x, attempts } : undefined; });
      tell();
    }
  }
  return result;
}
let last: Promise<unknown> = Promise.resolve();
/** Sends everything this child has waiting, one tab at a time. */
export function flush(studentId: string): Promise<Sent> {
  const mine = last.then(async (): Promise<Sent> => (navigator.locks ? await navigator.locks.request("sikai-sync", () => sendAll(studentId)) : sendAll(studentId)));
  last = mine.catch(() => {});
  return mine;
}

// ---------- the pack of missions kept for offline play ----------
export type SavedPack = OfflinePack & { savedAt: number };
const PACK_DAYS = 30;
export async function getPack() {
  const p = await read<SavedPack>("pack");
  return p && Date.now() - p.savedAt < PACK_DAYS * 86_400_000 ? p : undefined;
}
export async function refreshPack(studentId: string, force = false) {
  const p = await getPack();
  if (!force && p?.student.id === studentId && Date.now() - p.savedAt < 10 * 60_000) return true;
  try {
    const res = await fetch("/api/play/pack", { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return false;
    const pack = (await res.json()) as OfflinePack;
    if (pack.student.id !== studentId) return false;
    await change<SavedPack>("pack", () => ({ ...pack, savedAt: Date.now() }));
    tell();
    return true;
  } catch { return false; }
}
export const clearPack = () => change("pack", () => undefined);
/** Signing out without internet: remembered here, and finished on the server at the next connection. */
export const markSignedOut = (yes: boolean) => change<boolean>("signed-out", () => yes || undefined);
export const isSignedOut = async () => (await read<boolean>("signed-out")) === true;
