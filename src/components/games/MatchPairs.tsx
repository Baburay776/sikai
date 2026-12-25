"use client";
import { useRef, useState } from "react";
import type { PairsPayload } from "@/lib/content-schema";
import { translator } from "@/lib/i18n";
import { FaceView, faceLabel } from "@/components/Visual";
import { shuffled, type GameProps } from "./types";

const TINTS = ["#ffe3a6", "#cfe9f7", "#e4d9f9", "#d9efd3", "#fbd3c8"];

export function MatchPairs({ payload, lang, subjectKey, onFirst, onMiss, onSolved }: GameProps<PairsPayload>) {
  const [rights] = useState(() => shuffled(payload.pairs.length));
  const [left, setLeft] = useState<number | null>(null);
  const [joined, setJoined] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const moves = useRef<[number, number][]>([]);
  const t = translator(lang);
  const pickRight = (r: number) => {
    if (left === null || joined.includes(r)) return;
    if (moves.current.length < 100) moves.current.push([left, r]);
    if (left !== r) { setShake(r); setTimeout(() => setShake(null), 450); onMiss(false); return; }
    const now = [...joined, r];
    setJoined(now); setLeft(null);
    if (now.length === payload.pairs.length) { onFirst({ kind: "pairs", moves: moves.current }); onSolved(); }
  };
  const look = (i: number) => (joined.includes(i) ? { background: TINTS[joined.indexOf(i) % TINTS.length], borderColor: "#5e9c54" } : undefined);
  const mark = (i: number) => joined.includes(i) && <span className="absolute -top-2 -right-1 grid size-7 animate-pop place-items-center rounded-full bg-[#4c8443] text-base text-white" aria-hidden>{joined.indexOf(i) + 1}</span>;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <p className="mb-3 text-center text-lg text-muted">{t("tapPairs")}</p>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:gap-x-16">
        {payload.pairs.map((p, row) => {
          const r = rights[row]!;
          return [
            <button key={`l${row}`} type="button" className="tile" style={look(row)} data-on={left === row} aria-pressed={left === row} disabled={joined.includes(row)} aria-label={faceLabel(p.left, lang, subjectKey)} onClick={() => setLeft(row)}>
              <FaceView face={p.left} lang={lang} subjectKey={subjectKey} />{mark(row)}
            </button>,
            <button key={`r${r}`} type="button" className={`tile ${shake === r ? "animate-wiggle" : ""}`} style={look(r)} disabled={joined.includes(r) || left === null} aria-label={faceLabel(payload.pairs[r]!.right, lang, subjectKey)} onClick={() => pickRight(r)}>
              <FaceView face={payload.pairs[r]!.right} lang={lang} subjectKey={subjectKey} />{mark(r)}
            </button>,
          ];
        })}
      </div>
    </div>
  );
}
