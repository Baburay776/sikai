import { digits } from "./dates";
import type { Text } from "./content-schema";
import { messages, type MessageKey } from "./messages";

import type { Lang } from "./lang";
export type { Lang };
export type { MessageKey };

export function translator(lang: Lang) {
  return (key: MessageKey, vars: Record<string, string | number> = {}) =>
    messages[key][lang === "en" ? 0 : 1].replace(/\{(\w+)\}/g, (_, k) => digits(vars[k] ?? "", lang));
}
export type T = ReturnType<typeof translator>;

/** Curriculum text. In Nepali, numbers use Devanagari digits, except inside English lessons. */
export function say(text: Text, lang: Lang, subjectKey?: string): string {
  const s = typeof text === "string" ? text : text[lang];
  return subjectKey === "english" ? s : digits(s, lang);
}
export const pick = <N extends { nameEn: string; nameNe: string }>(o: N, lang: Lang) => (lang === "ne" ? o.nameNe : o.nameEn);
