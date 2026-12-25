"use client";
import { useState, useTransition } from "react";
import { addMarksAction } from "@/app/teacher-actions";
import { translator, type Lang } from "@/lib/i18n";
export function MarkForm({ classId, students, subjects, lang }: { classId: string; students: { id: string; name: string; code: string }[]; subjects: { key: string; name: string }[]; lang: Lang }) {
  const t = translator(lang), [busy, start] = useTransition(), [message, setMessage] = useState<"saved" | "checkScores" | null>(null);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const scores = students.flatMap((s) => { const v = String(f.get(s.id) ?? "").trim(); return v ? [{ studentId: s.id, score: Number(v) }] : []; });
    start(async () => {
      let ok = false;
      try { ok = await addMarksAction({ classId, term: Number(f.get("term")), subjectKey: f.get("subject"), kind: f.get("kind"), title: f.get("title"), outOf: Number(f.get("outOf")), scores }); } catch { /* shown */ }
      setMessage(ok ? "saved" : "checkScores");
      if (ok) form.reset();
    });
  };
  const field = "grid gap-1 font-semibold";
  return (
    <form onSubmit={submit} className="card mb-6 p-5">
      <h2 className="mb-3 text-xl">{t("newMarks")}</h2>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className={field}>{t("term")}<select name="term" className="input">{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{t("termN", { n })}</option>)}</select></label>
        <label className={field}>{t("subject")}<select name="subject" className="input">{subjects.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select></label>
        <label className={field}>{t("kind")}<select name="kind" className="input">{(["HANDWRITING", "ORAL", "PRACTICAL", "WRITTEN"] as const).map((k) => <option key={k} value={k}>{t(k)}</option>)}</select></label>
        <label className={field}>{t("titleField")}<input name="title" required maxLength={80} className="input" /></label>
        <label className={field}>{t("outOf")}<input name="outOf" type="number" required min={1} max={1000} defaultValue={10} className="input" /></label>
      </div>
      <p className="mb-2 text-muted">{t("leaveBlank")}</p>
      <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">{students.map((s) => <label key={s.id} className="flex items-center justify-between gap-3">{s.name}<input name={s.id} type="number" min={0} max={1000} step="0.01" inputMode="decimal" className="input w-24" /></label>)}</div>
      <div className="mt-4 flex items-center gap-4"><button className="btn-main" disabled={busy}>{t("saveDraft")}</button>{message && <span role="status">{t(message)}</span>}</div>
    </form>
  );
}
