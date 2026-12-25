"use client";
import { useState, useTransition } from "react";
import { assignAction } from "@/app/teacher-actions";
import { translator, type Lang } from "@/lib/i18n";
export function AssignButton({ activityId, studentId, name, lang }: { activityId: string; studentId: string; name: string; lang: Lang }) {
  const t = translator(lang), [busy, start] = useTransition(), [n, setN] = useState<number | null | undefined>();
  if (typeof n === "number") return <span role="status" className="font-semibold text-[#22541f]">{t(n ? "given" : "givenAlready")}</span>;
  return <><button type="button" className="btn-sm bg-marigold" disabled={busy} onClick={() => start(async () => { try { setN(await assignAction(activityId, [studentId])); } catch { setN(null); } })}>{t("giveAgain", { activity: name })}</button>{n === null && <span role="alert">{t("wentWrong")}</span>}</>;
}
