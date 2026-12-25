"use client";
import { useState } from "react";
import { signOutAction } from "@/app/actions";
import { translator, type Lang } from "@/lib/i18n";
import { clearPack, markSignedOut, waitingCount } from "@/lib/outbox";
/** Signs a child out, removes their missions from the phone, and warns about answers not sent yet. */
export function LeaveButton({ studentId, name, lang, onOffline }: { studentId: string; name: string; lang: Lang; onOffline?: () => void }) {
  const t = translator(lang), [waiting, setWaiting] = useState(0);
  const leave = async (sure: boolean) => {
    const n = await waitingCount(studentId).catch(() => 0);
    if (n && !sure) return setWaiting(n);
    await clearPack().catch(() => {});
    if (onOffline) { await markSignedOut(true); return onOffline(); }
    await signOutAction();
  };
  return <div className="grid justify-items-start gap-3">{waiting > 0 && <p role="alert" className="rounded-2xl bg-cream p-4 text-lg">{t("signOutWaiting", { n: waiting })}</p>}<button type="button" className="btn-soft" onClick={() => void leave(waiting > 0)}>{waiting ? t("signOutAnyway") : t("notYou", { name })}</button></div>;
}
