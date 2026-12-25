"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { importAction, type ImportResult } from "@/app/teacher-actions";
import { readStudents } from "@/lib/csv";
import { translator, type Lang } from "@/lib/i18n";
export function ImportForm({ classId, lang }: { classId: string; lang: Lang }) {
  const t = translator(lang), [text, setText] = useState(""), [busy, start] = useTransition(), [result, setResult] = useState<ImportResult | null>(null);
  const { students, errors } = readStudents(text);
  if (result && "added" in result) return <div className="card p-6"><p role="status" className="mb-4 text-xl">{t("added", { n: result.added })}</p><Link href={`/teacher/classes/${classId}/cards`} className="btn-main">{t("loginCards")}</Link></div>;
  return (
    <div className="card grid max-w-3xl gap-4 p-5">
      <p className="text-lg">{t("importHelp")}</p><p className="rounded-2xl bg-cream p-3">{t("importPrivacy")}</p>
      <label className="font-semibold">{t("csvFile")}<input type="file" accept=".csv,text/csv,text/plain" className="mt-1 block w-full text-base file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-cream file:px-4 file:font-semibold" onChange={async (e) => { const f = e.target.files?.[0]; if (f && f.size < 100_000) { setText(await f.text()); setResult(null); } }} /></label>
      <label className="grid gap-1 font-semibold">{t("studentList")}<textarea value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} rows={9} placeholder={"सीता राई, 12\nRam Thapa"} className="input py-2 font-normal" /></label>
      <div role="status" className="grid gap-1 font-semibold text-[#8a2c0d]">{errors.slice(0, 8).map((e) => <p key={e.line}>{t(`lineProblem_${e.problem}`, { n: e.line })}</p>)}{result && "taken" in result && <p>{t("codesTaken", { codes: result.taken.join(", ") })}</p>}{result && "failed" in result && <p>{t("wentWrong")}</p>}</div>
      <button type="button" className="btn-main justify-self-start" disabled={busy || !students.length || errors.length > 0} onClick={() => start(async () => { try { setResult(await importAction(classId, text)); } catch { setResult({ failed: true }); } })}>{t("willAdd", { n: students.length })}</button>
    </div>
  );
}
