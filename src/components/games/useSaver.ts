"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { flush, saveAnswer, saveFinish, type Run, type Sent } from "@/lib/outbox";
import { isLasting } from "@/lib/store";
import type { SyncBody } from "@/server/play";

export type SaveState = "idle" | "saving" | "saved" | Exclude<Sent, "ok">;

/** Writes answers to the device, then sends them, retrying while the page is open. */
export function useSaver(run: Run) {
  const [state, setState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), wait = useRef(2000), pending = useRef(false), writing = useRef<Promise<unknown>>(Promise.resolve());

  const send = useCallback(async () => {
    clearTimeout(timer.current);
    if (!pending.current) return;
    const sent = await flush(run.studentId).catch((): Sent => "waiting");
    setState(sent === "ok" ? "saved" : sent);
    if (sent === "ok") { pending.current = false; wait.current = 2000; }
    if (sent !== "waiting") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void send(), wait.current);
    wait.current = Math.min(wait.current * 2, 30_000);
  }, [run]);
  const store = (write: () => Promise<void>) => {
    pending.current = true;
    setState((s) => (s === "waiting" || s === "signed-out" ? s : "saving"));
    writing.current = writing.current.then(write).then(() => void send(), () => setState("refused"));
  };
  useEffect(() => {
    let lasting = true;
    void isLasting().then((v) => { lasting = v; });
    const online = () => void send(), leaving = (e: BeforeUnloadEvent) => { if (!lasting && pending.current) e.preventDefault(); };
    window.addEventListener("online", online); window.addEventListener("beforeunload", leaving);
    return () => { clearTimeout(timer.current); window.removeEventListener("online", online); window.removeEventListener("beforeunload", leaving); };
  }, [send]);
  return {
    state, retry: () => void send(),
    add: (a: SyncBody["attempts"][number], correct: boolean) => store(() => saveAnswer(run, a, correct)),
    finish: (right: number, total: number) => store(() => saveFinish(run, right, total)),
  };
}
