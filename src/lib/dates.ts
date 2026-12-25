import * as converter from "nepali-date-converter";
import type { Lang } from "./lang";

// The package is CommonJS; bundlers and Node expose its default export differently.
const mod = converter as unknown as { default: unknown };
const NepaliDate = ((mod.default as { default?: unknown })?.default ?? mod.default) as new (d: Date) => {
  getYear(): number; getMonth(): number; getDate(): number;
};

const NEPAL_OFFSET = (5 * 60 + 45) * 60_000; // no daylight saving
const DAY = 86_400_000;

/** Whole days since 1970 on a Nepal calendar. */
export const nepalDay = (at: Date) => Math.floor((at.getTime() + NEPAL_OFFSET) / DAY);

const BS_MONTHS = {
  en: ["Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Asoj", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"],
  ne: ["वैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"],
};
const AD_MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ne: ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"],
};

export const digits = (s: string | number, lang: Lang) =>
  lang === "ne" ? String(s).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[+d]!) : String(s);

export function toBs(at: Date) {
  const local = new Date(at.getTime() + NEPAL_OFFSET);
  const d = new NepaliDate(new Date(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
  return { year: d.getYear(), month: d.getMonth() + 1, day: d.getDate() };
}
export function bsDate(at: Date, lang: Lang) {
  const d = toBs(at);
  return digits(`${d.day} ${BS_MONTHS[lang][d.month - 1]} ${d.year}`, lang);
}
export function adDate(at: Date, lang: Lang) {
  const l = new Date(at.getTime() + NEPAL_OFFSET);
  return digits(`${l.getUTCDate()} ${AD_MONTHS[lang][l.getUTCMonth()]} ${l.getUTCFullYear()}`, lang);
}
export function nepalTime(at: Date, lang: Lang) {
  const l = new Date(at.getTime() + NEPAL_OFFSET);
  return digits(`${l.getUTCHours()}:${String(l.getUTCMinutes()).padStart(2, "0")}`, lang);
}
