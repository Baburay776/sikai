"use client";
import { useState } from "react";
import type { ChoicePayload } from "@/lib/content-schema";
import { FaceView, faceLabel } from "@/components/Visual";
import { shuffled, type GameProps } from "./types";

export function Quiz({ payload, lang, subjectKey, onFirst, onMiss, onSolved }: GameProps<ChoicePayload>) {
  const [order] = useState(() => {
    const o = shuffled(payload.options.length);
    return Math.random() < 0.5 && o.length === 2 ? [...o].reverse() : o;
  });
  const [out, setOut] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const choose = (i: number) => {
    if (solved || out.includes(i)) return;
    if (!out.length) onFirst({ kind: "choice", choice: i });
    if (i === payload.answer) { setSolved(true); onSolved(); }
    else { setOut([...out, i]); onMiss(false); }
  };
  return (
    <div className={`mx-auto grid w-full max-w-2xl gap-3 ${payload.options.length === 3 ? "sm:grid-cols-3" : "grid-cols-2"}`}>
      {order.map((i) => (
        <button key={i} type="button" className="tile" aria-label={faceLabel(payload.options[i]!, lang, subjectKey)} data-out={out.includes(i)} data-good={solved && i === payload.answer} disabled={solved || out.includes(i)} onClick={() => choose(i)}>
          <FaceView face={payload.options[i]!} lang={lang} subjectKey={subjectKey} />
        </button>
      ))}
    </div>
  );
}
