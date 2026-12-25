import { digits } from "@/lib/dates";
import type { Lang, T } from "@/lib/i18n";
import type { Band } from "@/lib/mastery";
/** Deliberately not red: colour backs up the words, it never replaces them. */
export const BAND: Record<Band, string> = { secure: "bg-[#d8efd2] text-[#22541f]", developing: "bg-[#ffefc2] text-[#6b4700]", support: "bg-[#fbd9cd] text-[#8a2c0d]" };
export const percent = (s: number, lang: Lang) => digits(`${Math.round(s * 100)}%`, lang);
export const BandChip = ({ band, score, lang, t }: { band: Band | null; score: number | null; lang: Lang; t: T }) =>
  band && score !== null ? <span className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${BAND[band]}`}>{t(`band_${band}`)} · {percent(score, lang)}</span> : <span className="text-sm text-muted">{t("notEnough")}</span>;

export function ClassPicker({ classes, value, t, all = false, extra }: { classes: { id: string; grade: number; section: string }[]; value?: string; t: T; all?: boolean; extra?: React.ReactNode }) {
  return (
    <form className="no-print flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 font-semibold">{t("classes")}<select key={value} name="class" defaultValue={value ?? ""} className="input">{all && <option value="">{t("allClasses")}</option>}{classes.map((c) => <option key={c.id} value={c.id}>{t("classN", { n: c.grade })} {c.section}</option>)}</select></label>
      {extra}<button className="btn-sm">{t("show")}</button>
    </form>
  );
}
