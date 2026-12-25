import type { Face, Visual as V } from "@/lib/content-schema";
import { say, type Lang } from "@/lib/i18n";
import { PIC_NAMES } from "./art/picNames";
import { Pic } from "./art/Pic";

const O = "#ef7c2f", LINE = "#a8441c";

function Fraction({ n, d }: { n: number; d: number }) {
  const at = (i: number) => { const a = (i / d) * 2 * Math.PI - Math.PI / 2; return `${(50 + 44 * Math.cos(a)).toFixed(2)} ${(50 + 44 * Math.sin(a)).toFixed(2)}`; };
  return (
    <svg viewBox="0 0 100 100" className="h-full max-h-36 min-h-14 w-full" aria-hidden>
      {d === 1 ? <circle cx="50" cy="50" r="44" fill={n ? O : "#fff3dc"} stroke={LINE} strokeWidth="3" />
        : Array.from({ length: d }, (_, i) => <path key={i} d={`M50 50 L${at(i)} A44 44 0 0 1 ${at(i + 1)}Z`} fill={i < n ? O : "#fff3dc"} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />)}
    </svg>
  );
}
function Blocks({ tens, ones }: { tens: number; ones: number }) {
  const cols = Math.ceil(ones / 5), w = tens * 14 + (tens && ones ? 8 : 0) + cols * 12;
  return (
    <svg viewBox={`-2 -2 ${w + 4} 104`} className="h-full max-h-36 min-h-16 w-full" aria-hidden>
      {Array.from({ length: tens }, (_, t) => <g key={t}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={t * 14} y={i * 10} width="10" height="10" fill="#fbb731" stroke={LINE} strokeWidth="1.500" />)}</g>)}
      {Array.from({ length: ones }, (_, i) => <rect key={i} x={tens * 14 + (tens ? 8 : 0) + Math.floor(i / 5) * 12} y={90 - (i % 5) * 12} width="10" height="10" rx="1.500" fill="#a4d6ee" stroke="#3f83b5" strokeWidth="1.500" />)}
    </svg>
  );
}
function Grid({ w, h }: { w: number; h: number }) {
  return (
    <svg viewBox={`-1 -1 ${w * 20 + 2} ${h * 20 + 2}`} className="h-full max-h-36 min-h-12 w-full" aria-hidden>
      {Array.from({ length: w * h }, (_, i) => <rect key={i} x={(i % w) * 20} y={Math.floor(i / w) * 20} width="20" height="20" fill="#dff0d8" stroke="#5e9c54" strokeWidth="2" />)}
    </svg>
  );
}

/** `small` is used inside answer cards, the larger form above a question. */
export function Visual({ visual: v, lang, subjectKey, small = false }: { visual: V; lang: Lang; subjectKey?: string; small?: boolean }) {
  const many = (name: Parameters<typeof Pic>[0]["name"], n: number, key?: number) => (
    <span key={key} className={`grow inline-grid justify-items-center gap-1 ${key === undefined ? "" : "rounded-2xl border-2 border-dashed border-orange/60 bg-white p-1.5"}`} style={{ gridTemplateColumns: `repeat(${Math.min(n, n > 6 ? 5 : n === 4 ? 2 : 3)}, auto)` }}>
      {Array.from({ length: n }, (_, i) => <Pic key={i} name={name} className={small ? (n > 1 ? "size-7" : "size-14") : key !== undefined ? "size-8 sm:size-10" : n > 1 ? "size-12 sm:size-14" : "size-28 sm:size-32"} />)}
    </span>
  );
  switch (v.type) {
    case "pic": return many(v.name, v.count ?? 1);
    case "row": return <span className="grow flex flex-wrap items-center justify-center gap-3">{v.names.map((n) => <Pic key={n} name={n} className={small ? "size-9" : "size-20 sm:size-24"} />)}</span>;
    case "groups": return <span className="flex flex-wrap items-center justify-center gap-2">{Array.from({ length: v.groups }, (_, i) => many(v.name, v.each, i))}</span>;
    case "blocks": return <span className={small ? "block h-20 w-24" : "block h-36 w-56"}><Blocks tens={v.tens} ones={v.ones} /></span>;
    case "fraction": return <span className={small ? "block size-20" : "block size-36"}><Fraction n={v.n} d={v.d} /></span>;
    case "grid": return <span className={small ? "block h-16 w-24" : "block h-36 w-60"}><Grid w={v.w} h={v.h} /></span>;
    case "shape": return <svg viewBox="0 0 64 64" className={small ? "size-14" : "size-32"} aria-hidden>{{ circle: <circle cx="32" cy="32" r="26" fill={O} />, square: <rect x="8" y="8" width="48" height="48" fill={O} />, triangle: <path d="M32 6 60 56H4z" fill={O} />, rectangle: <rect x="4" y="16" width="56" height="32" fill={O} /> }[v.name]}</svg>;
    case "big": return <span className="text-center font-display text-4xl font-extrabold leading-tight sm:text-5xl">{say(v.text, lang, subjectKey)}</span>;
  }
}

export function describe(v: V, lang: Lang, subjectKey?: string): string {
  const pic = (n: keyof typeof PIC_NAMES) => PIC_NAMES[n][lang === "en" || subjectKey === "english" ? 0 : 1];
  switch (v.type) {
    case "pic": return v.count && v.count > 1 ? say(`${v.count} × ${pic(v.name)}`, lang, subjectKey) : pic(v.name);
    case "row": return v.names.map(pic).join(", ");
    case "groups": return say(`${v.groups} × ${v.each} ${pic(v.name)}`, lang);
    case "blocks": return say({ en: `${v.tens} tens, ${v.ones} ones`, ne: `${v.tens} दश, ${v.ones} एक` }, lang);
    case "fraction": return say({ en: `${v.n} of ${v.d} parts`, ne: `${v.d} मध्ये ${v.n} भाग` }, lang);
    case "grid": return say({ en: `${v.w} by ${v.h} squares`, ne: `${v.w} गुणा ${v.h} वर्ग` }, lang);
    case "shape": return { circle: ["circle", "गोलो"], square: ["square", "वर्ग"], triangle: ["triangle", "त्रिभुज"], rectangle: ["rectangle", "आयत"] }[v.name][lang === "en" ? 0 : 1]!;
    case "big": return say(v.text, lang, subjectKey);
  }
}
export const faceLabel = (f: Face, lang: Lang, subjectKey?: string) =>
  [f.text && say(f.text, lang, subjectKey), f.visual && describe(f.visual, lang, subjectKey)].filter(Boolean).join(", ");
export function FaceView({ face, lang, subjectKey }: { face: Face; lang: Lang; subjectKey?: string }) {
  return <span className="flex flex-col items-center gap-2">{face.visual && <Visual visual={face.visual} lang={lang} subjectKey={subjectKey} small />}{face.text && <span>{say(face.text, lang, subjectKey)}</span>}</span>;
}
