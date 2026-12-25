"use client";
import { useState, useTransition } from "react";
import { followUpAction } from "@/app/teacher-actions";
import { translator, type Lang } from "@/lib/i18n";
export function FollowUpForm({ studentId, topicId, lang }: { studentId: string; topicId: string | null; lang: Lang }) {
  const t = translator(lang), [note, setNote] = useState(""), [busy, start] = useTransition(), [failed, setFailed] = useState(false);
  const send = (kind: "NOTE" | "RESOLVED") => start(async () => { try { const ok = await followUpAction({ studentId, topicId, kind, note: kind === "NOTE" ? note : undefined }); setFailed(!ok); if (ok) setNote(""); } catch { setFailed(true); } });
  return (
    <div className="flex flex-wrap gap-2">
      <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} aria-label={t("addNote")} placeholder={t("addNote")} className="input min-w-52 flex-1" />
      <button type="button" className="btn-sm" disabled={busy || !note.trim()} onClick={() => send("NOTE")}>{t("saveNote")}</button><button type="button" className="btn-sm" disabled={busy} onClick={() => send("RESOLVED")}>{t("resolve")}</button>
      {failed && <span role="alert">{t("wentWrong")}</span>}
    </div>
  );
}
