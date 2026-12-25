"use client";
import { useState } from "react";
import { digits } from "@/lib/dates";
import { translator, type Lang } from "@/lib/i18n";

type Point = { value: number; answers: number } | null;
const DAYS = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ne: ["आइत", "सोम", "मङ्गल", "बुध", "बिही", "शुक्र", "शनि"] };
const NOW = "#e0700f", BEFORE = "#7c5ce0"; // checked for colour-blind separation and contrast
const X = (i: number) => 52 + i * 51, Y = (v: number) => 172 - v * 150;

export function WeekChart({ week, lang }: { week: { thisWeek: Point; lastWeek: Point }[]; lang: Lang }) {
  const t = translator(lang), [at, setAt] = useState<number | null>(null), days = DAYS[lang];
  if (!week.some((d) => d.thisWeek || d.lastWeek)) return <p className="grid min-h-48 place-items-center px-6 text-center text-muted">{t("noWeek")}</p>;
  // Days nobody played are gaps, not zeros.
  const line = (key: "thisWeek" | "lastWeek") => week.map((d, i) => (d[key] ? `${i > 0 && week[i - 1]![key] ? "L" : "M"}${X(i)} ${Y(d[key]!.value)}` : "")).join(" ");
  const text = (p: Point) => (p ? `${digits(Math.round(p.value * 100), lang)}% · ${t("answersN", { n: p.answers })}` : "–");
  const mark = at === null ? null : week[at]!;
  return (
    <figure>
      <div className="mb-1 flex flex-wrap gap-x-5 text-sm"><span className="flex items-center gap-2"><svg width="26" height="10" aria-hidden><path d="M1 5h24" stroke={NOW} strokeWidth="2.500" /><circle cx="13" cy="5" r="4" fill={NOW} /></svg>{t("thisWeek")}</span><span className="flex items-center gap-2"><svg width="26" height="10" aria-hidden><path d="M1 5h24" stroke={BEFORE} strokeWidth="2.500" strokeDasharray="5 4" /><circle cx="13" cy="5" r="4" fill={BEFORE} /></svg>{t("lastWeek")}</span></div>
      <div className="relative" onMouseLeave={() => setAt(null)}>
        <svg viewBox="0 0 384 200" className="w-full" role="img" aria-label={t("performanceNote")}>
          {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v}><path d={`M44 ${Y(v)}H376`} stroke="#efe3cb" /><text x="38" y={Y(v) + 4} textAnchor="end" className="fill-muted text-[13px]">{digits(v * 100, lang)}%</text></g>)}
          {at !== null && <path d={`M${X(at)} ${Y(1)}V${Y(0)}`} stroke="#b9a98a" />}
          <path d={line("lastWeek")} fill="none" stroke={BEFORE} strokeWidth="2.500" strokeDasharray="6 5" strokeLinejoin="round" /><path d={line("thisWeek")} fill="none" stroke={NOW} strokeWidth="2.500" strokeLinejoin="round" />
          {week.map((d, i) => <g key={i}>{d.lastWeek && <circle cx={X(i)} cy={Y(d.lastWeek.value)} r="4.500" fill={BEFORE} stroke="#fffdf8" strokeWidth="2" />}{d.thisWeek && <circle cx={X(i)} cy={Y(d.thisWeek.value)} r="5" fill={NOW} stroke="#fffdf8" strokeWidth="2" />}<text x={X(i)} y="194" textAnchor="middle" className="fill-ink text-[14px]">{days[i]}</text><rect x={X(i) - 25} y="0" width="51" height="200" fill="transparent" tabIndex={0} aria-label={`${days[i]}. ${t("thisWeek")}: ${text(d.thisWeek)}. ${t("lastWeek")}: ${text(d.lastWeek)}`} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} onClick={() => setAt(i)} /></g>)}
        </svg>
        {mark && at !== null && <div className="pointer-events-none absolute top-0 z-10 rounded-xl border border-line bg-white px-3 py-2 text-sm whitespace-nowrap shadow-card" style={{ left: `${(X(at) / 384) * 100}%`, transform: `translateX(${at > 3 ? "calc(-100% - 10px)" : "10px"})` }}><b>{days[at]}</b><br />{t("thisWeek")}: {text(mark.thisWeek)}<br />{t("lastWeek")}: {text(mark.lastWeek)}</div>}
      </div>
      <details className="text-sm"><summary className="min-h-8 cursor-pointer text-muted">{t("asTable")}</summary><table className="w-full"><thead><tr>{(["day", "thisWeek", "lastWeek"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead><tbody>{week.map((d, i) => <tr key={i}><td className="px-3 py-1">{days[i]}</td><td className="px-3 py-1">{text(d.thisWeek)}</td><td className="px-3 py-1">{text(d.lastWeek)}</td></tr>)}</tbody></table></details>
    </figure>
  );
}
