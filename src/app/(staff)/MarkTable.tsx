"use client";
import { useState, useTransition } from "react";
import { approveMarksAction, changeMarkAction } from "@/app/teacher-actions";
import { digits } from "@/lib/dates";
import { translator, type Lang, type MessageKey } from "@/lib/i18n";
export type MarkRow = { id: string; student: string; term: number; subject: string; kind: MessageKey; title: string; score: number; outOf: number; approved: boolean; changes: { from: number; to: number; reason: string }[] };
export function MarkTable({ marks, lang, names = true }: { marks: MarkRow[]; lang: Lang; names?: boolean }) {
  const t = translator(lang), [busy, start] = useTransition(), [edit, setEdit] = useState<string | null>(null), [score, setScore] = useState(""), [reason, setReason] = useState(""), [bad, setBad] = useState(false);
  if (!marks.length) return <p className="card p-5 text-muted">{t("noMarks")}</p>;
  const drafts = marks.filter((m) => !m.approved).map((m) => m.id);
  const save = (m: MarkRow) => start(async () => { const n = Number(score); let ok = false; if (score.trim() && n >= 0 && n <= m.outOf) try { ok = await changeMarkAction({ id: m.id, score: n, reason }); } catch { /* shown */ } setBad(!ok); if (ok) setEdit(null); });
  return (
    <>
      {drafts.length > 1 && <button type="button" className="btn-sm mb-3 bg-marigold" disabled={busy} onClick={() => start(() => approveMarksAction(drafts.slice(0, 200)))}>{t("approveAll", { n: drafts.length })}</button>}
      <div className="card overflow-x-auto"><table className="w-full min-w-3xl"><thead className="border-b border-line"><tr>{names && <th className="th" scope="col">{t("name")}</th>}{(["term", "subject", "kind", "titleField", "score", "status"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}<th /></tr></thead>
        <tbody className="divide-y divide-line">{marks.map((m) => (
          <tr key={m.id} data-testid="mark">
            {names && <td className="td font-semibold">{m.student}</td>}<td className="td">{digits(m.term, lang)}</td><td className="td">{m.subject}</td><td className="td">{t(m.kind)}</td>
            <td className="td">{m.title}{m.changes.map((c, i) => <span key={i} className="block text-sm text-muted">{t("changedFrom", c)}</span>)}</td>
            {edit === m.id ? <td colSpan={3} className="td"><div className="flex flex-wrap items-center gap-2"><input type="number" min={0} max={m.outOf} step="0.01" value={score} onChange={(e) => setScore(e.target.value)} aria-label={t("score")} className="input w-24" /><input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} aria-label={t("reason")} placeholder={t("reason")} className="input min-w-48 flex-1" /><button type="button" className="btn-sm bg-marigold" disabled={busy || !reason.trim()} onClick={() => save(m)}>{t("save")}</button><button type="button" className="btn-sm" onClick={() => setEdit(null)}>{t("close")}</button>{bad && <span role="alert" className="w-full">{t("checkScores")}</span>}</div></td>
              : <><td className="td whitespace-nowrap">{digits(`${m.score} / ${m.outOf}`, lang)}</td><td className="td"><span className={`rounded-full px-3 py-1 text-sm font-semibold ${m.approved ? "bg-[#d8efd2] text-[#22541f]" : "bg-cream"}`}>{t(m.approved ? "approved" : "draft")}</span></td><td className="td"><div className="flex gap-2">{!m.approved && <button type="button" className="btn-sm" disabled={busy} onClick={() => start(() => approveMarksAction([m.id]))}>{t("approve")}</button>}<button type="button" className="btn-sm" disabled={busy} onClick={() => { setEdit(m.id); setScore(String(m.score)); setReason(""); setBad(false); }}>{t("change")}</button></div></td></>}
          </tr>))}</tbody></table></div>
    </>
  );
}
