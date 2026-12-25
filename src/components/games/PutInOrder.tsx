"use client";
import { useState } from "react";
import type { OrderPayload } from "@/lib/content-schema";
import { digits } from "@/lib/dates";
import { translator } from "@/lib/i18n";
import { FaceView, faceLabel } from "@/components/Visual";
import { shuffled, type GameProps } from "./types";

export function PutInOrder({ payload, lang, subjectKey, onFirst, onMiss, onSolved }: GameProps<OrderPayload>) {
  const n = payload.items.length;
  const [cards] = useState(() => shuffled(n));
  const [placed, setPlaced] = useState<number[]>([]);
  const [checks, setChecks] = useState(0);
  const [solved, setSolved] = useState(false);
  const t = translator(lang);
  const finish = () => { setPlaced(payload.items.map((_, i) => i)); setSolved(true); onSolved(); };
  const check = () => {
    if (!checks) onFirst({ kind: "order", order: placed });
    setChecks(checks + 1);
    if (placed.every((v, i) => v === i)) return finish();
    const firstWrong = placed.findIndex((v, i) => v !== i);
    setPlaced(placed.slice(0, firstWrong)); // keep the part that is already right
    onMiss(checks >= 1);
  };
  return (
    <div className="mx-auto w-full max-w-3xl">
      <p className="mb-3 text-center text-lg text-muted">{t("tapOrder")}</p>
      <ol className="mb-4 grid gap-1.5 sm:gap-2 sm:auto-cols-fr sm:grid-flow-col">
        {payload.items.map((_, slot) => {
          const i = placed[slot];
          return (
            <li key={slot} className="flex items-center gap-2 sm:flex-col">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream font-display text-lg font-bold">{digits(slot + 1, lang)}</span>
              {i === undefined ? <span className="min-h-13 w-full rounded-3xl border-3 border-dashed sm:min-h-20 border-[#dcbf8d]" /> : (
                <button type="button" className="tile min-h-13 w-full animate-pop py-1 sm:min-h-20 sm:py-3" data-good={solved} disabled={solved} aria-label={faceLabel(payload.items[i]!, lang, subjectKey)} onClick={() => setPlaced(placed.filter((x) => x !== i))}>
                  <FaceView face={payload.items[i]!} lang={lang} subjectKey={subjectKey} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!solved && (
        <>
          <div className="flex flex-wrap justify-center gap-3">
            {cards.filter((i) => !placed.includes(i)).map((i) => (
              <button key={i} type="button" className="tile min-w-24" data-card aria-label={faceLabel(payload.items[i]!, lang, subjectKey)} onClick={() => setPlaced([...placed, i])}>
                <FaceView face={payload.items[i]!} lang={lang} subjectKey={subjectKey} />
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {placed.length > 0 && <button type="button" className="btn-soft" onClick={() => setPlaced([])}>{t("startAgain")}</button>}
            {checks >= 2 && <button type="button" className="btn-soft" onClick={finish}>{t("showMe")}</button>}
            {placed.length === n && <button type="button" className="btn-main min-w-36" onClick={check}>{t("check")}</button>}
          </div>
        </>
      )}
    </div>
  );
}
