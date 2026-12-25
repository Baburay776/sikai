"use client";
import { useState, useTransition } from "react";
import { assignAction } from "@/app/teacher-actions";
import { SubjectBadge } from "@/components/art/Icon";
import { translator, type Lang, type MessageKey } from "@/lib/i18n";
type A = { id: string; name: string; topic: string; subject: string; subjectKey: string; template: MessageKey; questions: number };
export function ActivityList({ activities, students, lang }: { activities: A[]; students: { id: string; name: string; code: string }[]; lang: Lang }) {
  const t = translator(lang), [open, setOpen] = useState<string | null>(null), [chosen, setChosen] = useState<string[]>([]), [busy, start] = useTransition(), [done, setDone] = useState<{ id: string; n: number | null } | null>(null);
  const all = chosen.length === students.length;
  return (
    <ul className="grid gap-3">
      {activities.map((a) => (
        <li key={a.id} className="card p-4">
          <div className="flex flex-wrap items-center gap-3"><SubjectBadge name={a.subjectKey} className="size-12" /><div className="mr-auto min-w-40"><h2 className="text-lg">{a.name}</h2><p className="text-muted">{a.subject} · {a.topic} · {t(a.template)} · {t("questionsCount", { n: a.questions })}</p></div>
            <button type="button" aria-expanded={open === a.id} className="btn-sm" disabled={!students.length} onClick={() => { setOpen(open === a.id ? null : a.id); setChosen(students.map((s) => s.id)); setDone(null); }}>{t(open === a.id ? "close" : "give")}</button></div>
          {done?.id === a.id && <p role="status" className="mt-3 rounded-xl bg-[#e3f3de] p-3 font-semibold">{done.n === null ? t("wentWrong") : t("assignedN", { n: done.n })}</p>}
          {open === a.id && (
            <fieldset className="mt-3 border-t border-line pt-3" disabled={busy}><legend className="sr-only">{t("assignTo")}</legend>
              <label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="size-5" checked={all} onChange={() => setChosen(all ? [] : students.map((s) => s.id))} />{t("wholeClass")}</label>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3">{students.map((s) => <label key={s.id} className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5" checked={chosen.includes(s.id)} onChange={() => setChosen(chosen.includes(s.id) ? chosen.filter((x) => x !== s.id) : [...chosen, s.id])} />{s.name} <span className="text-muted">{s.code}</span></label>)}</div>
              <button type="button" className="btn-main mt-3" disabled={!chosen.length} onClick={() => start(async () => { let n: number | null = null; try { n = await assignAction(a.id, chosen); } catch { /* shown below */ } setDone({ id: a.id, n }); setOpen(null); })}>{t("assignN", { n: chosen.length })}</button>
            </fieldset>
          )}
        </li>
      ))}
    </ul>
  );
}
