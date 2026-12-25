"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { signOutAction } from "@/app/actions";
import { translator, type Lang } from "@/lib/i18n";
import { flush, isSignedOut, markSignedOut, onOutbox, refreshPack, waitingCount, type Sent } from "@/lib/outbox";
import "./install";

/** On every student page: sends waiting answers, keeps missions ready for offline play, and shows the state. */
export function Keeper({ studentId, lang }: { studentId: string; lang: Lang }) {
  const t = translator(lang), router = useRouter(), [waiting, setWaiting] = useState(0), [state, setState] = useState<Sent>("ok");
  const run = useCallback(async () => {
    if (await isSignedOut()) { // signed out on this phone while there was no internet
      if (!navigator.onLine) return;
      await markSignedOut(false);
      return signOutAction();
    }
    const had = await waitingCount(studentId), sent = await flush(studentId), left = await waitingCount(studentId);
    setWaiting(left); setState(sent);
    if (sent === "ok") await refreshPack(studentId, had > 0);
    if (had > left) router.refresh();
  }, [studentId, router]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`).catch(() => {});
    const go = () => void run().catch(() => {}), seen = () => { if (document.visibilityState === "visible") go(); };
    go();
    const off = onOutbox(() => void waitingCount(studentId).then(setWaiting)), timer = setInterval(seen, 60_000);
    window.addEventListener("online", go); document.addEventListener("visibilitychange", seen);
    return () => { off(); clearInterval(timer); window.removeEventListener("online", go); document.removeEventListener("visibilitychange", seen); };
  }, [run, studentId]);
  if (!waiting || state === "ok") return null;
  return <p role="status" className="mb-4 rounded-2xl bg-cream px-4 py-2 font-semibold">{t("answersWaiting", { n: waiting })}{state === "signed-out" ? `. ${t("signInToSend")}` : <button type="button" className="ml-3 link" onClick={() => void run()}>{t("tryNow")}</button>}</p>;
}
