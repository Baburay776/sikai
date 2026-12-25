"use client";
import { useState, useTransition } from "react";
import { issueCardsAction, type Card } from "@/app/actions";
import { Avatar } from "@/components/art/Animals";
import { Icon } from "@/components/art/Icon";
import { translator, type Lang } from "@/lib/i18n";

type Props = { classId: string; className: string; school: { code: string; name: string }; students: { id: string; name: string; code: string; avatar: string }[]; lang: Lang };
export function CardMaker({ classId, className, school, students, lang }: Props) {
  const t = translator(lang), [busy, start] = useTransition();
  const [chosen, setChosen] = useState<string[]>([]);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [failed, setFailed] = useState(false);
  if (cards) return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center gap-4"><p role="status" className="max-w-2xl flex-1 rounded-2xl bg-cream p-4 font-semibold">{t("cardsOnce")}</p><button type="button" className="btn-main" onClick={() => window.print()}><Icon name="print" />{t("print")}</button></div>
      <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
        {cards.map((c) => (
          <article key={c.id} className="print-card card flex items-center gap-4 p-4" data-testid="login-card">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{school.name} · {className}</p>
              <p className="my-1 flex items-center gap-2 font-display text-xl font-bold leading-tight"><Avatar name={c.avatar} className="size-9" />{c.name}</p>
              {/* Codes stay in 0-9 because that is what the keypad types. */}
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-base"><dt className="text-muted">{t("schoolCode")}</dt><dd className="font-bold">{school.code}</dd><dt className="text-muted">{t("studentId")}</dt><dd className="font-bold">{c.code}</dd><dt className="text-muted">{t("pin")}</dt><dd className="font-bold tracking-widest" data-testid="pin">{c.pin}</dd></dl>
              <p className="mt-1 text-xs text-muted">{t("cardKeep")}</p>
            </div>
            <figure className="text-center">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.qr} alt="QR" width={128} height={128} className="size-32" /><figcaption className="text-xs">{t("cardScan")}</figcaption></figure>
          </article>
        ))}
      </div>
    </>
  );
  const all = chosen.length === students.length;
  return (
    <>
      <p className="mb-4 max-w-3xl text-lg">{t("cardsIntro")}</p>
      <fieldset className="card mb-5 divide-y divide-line px-5" disabled={busy}>
        <label className="flex min-h-13 items-center gap-3 font-semibold"><input type="checkbox" className="size-6 accent-[#a8441c]" checked={all} onChange={() => setChosen(all ? [] : students.map((s) => s.id))} />{t("selectAll")}</label>
        {students.map((s) => <label key={s.id} className="flex min-h-13 items-center gap-3"><input type="checkbox" className="size-6 accent-[#a8441c]" checked={chosen.includes(s.id)} onChange={() => setChosen(chosen.includes(s.id) ? chosen.filter((x) => x !== s.id) : [...chosen, s.id])} /><Avatar name={s.avatar} className="size-9" />{s.name}<span className="text-muted">{s.code}</span></label>)}
      </fieldset>
      {failed && <p role="alert" className="mb-3">{t("wentWrong")}</p>}
      <button type="button" className="btn-main" disabled={busy || !chosen.length} onClick={() => start(async () => { try { const r = await issueCardsAction(classId, chosen); setFailed(!r); setCards(r); } catch { setFailed(true); } })}>{t("makeCards", { n: chosen.length })}</button>
    </>
  );
}
