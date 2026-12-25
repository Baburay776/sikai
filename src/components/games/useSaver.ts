"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SyncBody } from "@/server/play";

export type SaveState = "idle" | "saving" | "saved" | "waiting" | "refused";
type Run = Pick<SyncBody, "runId" | "activityId" | "startedAt">;

/** Sends answers one batch at a time and keeps retrying while the page is open. Resending is harmless. */
export function useSaver(run: Run) {
  const queue = useRef<SyncBody["attempts"]>([]);
  const finished = useRef(false);
  const told = useRef(false);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wait = useRef(2000);
  const [state, setState] = useState<SaveState>("idle");

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (busy.current || !(queue.current.length || (finished.current && !told.current))) return;
    busy.current = true;
    setState((s) => (s === "waiting" ? s : "saving"));
    const batch = queue.current.slice(0, 50), end = finished.current && batch.length === queue.current.length;
    let result: "ok" | "retry" | "refused" = "retry";
    try {
      const res = await fetch("/api/play/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...run, finished: end, attempts: batch }), signal: AbortSignal.timeout(15_000) });
      result = res.ok ? "ok" : res.status >= 500 || res.status === 429 || res.status === 408 ? "retry" : "refused";
    } catch { /* offline or too slow */ }
    busy.current = false;
    if (result === "ok") {
      const sent = new Set(batch.map((a) => a.id));
      queue.current = queue.current.filter((a) => !sent.has(a.id));
      if (end) told.current = true;
      wait.current = 2000;
      if (queue.current.length || (finished.current && !told.current)) void flush(); else setState("saved");
    } else if (result === "refused") setState("refused");
    else {
      setState("waiting");
      timer.current = setTimeout(() => void flush(), wait.current);
      wait.current = Math.min(wait.current * 2, 30_000);
    }
  }, [run]);

  useEffect(() => {
    const online = () => void flush();
    const leaving = (e: BeforeUnloadEvent) => { if (queue.current.length || (finished.current && !told.current)) e.preventDefault(); };
    window.addEventListener("online", online);
    window.addEventListener("beforeunload", leaving);
    return () => { clearTimeout(timer.current); window.removeEventListener("online", online); window.removeEventListener("beforeunload", leaving); };
  }, [flush]);

  return {
    state, retry: () => void flush(),
    add: (a: SyncBody["attempts"][number]) => { queue.current.push(a); void flush(); },
    finish: () => { finished.current = true; void flush(); },
  };
}
