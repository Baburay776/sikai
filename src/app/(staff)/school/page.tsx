import { bsDate, digits } from "@/lib/dates";
import { schoolOverview } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
import { ClassGrid } from "../ClassGrid";
import { Stat } from "../Stat";
export const metadata = { title: "School" };
export default async function Page() {
  const [staff, { lang, t }] = await Promise.all([requireStaff("SCHOOL_ADMIN"), getT()]);
  const o = (await schoolOverview(staff))!;
  return (
    <>
      <h1 className="text-3xl">{t("schoolOverview")}</h1>
      {o.year && <p className="mb-5 text-muted">{t("academicYear")} {digits(o.year.bsYear, lang)} ({bsDate(o.year.startsOn, lang)} – {bsDate(o.year.endsOn, lang)})</p>}
      <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label={t("students")} value={digits(o.students, lang)} /><Stat label={t("activeToday")} value={digits(o.activeToday, lang)} /><Stat label={t("classes")} value={digits(o.classes.length, lang)} /><Stat label={t("teachers")} value={digits(o.teachers.length, lang)} /></div>
      <h2 className="mb-3 text-2xl">{t("classes")}</h2><ClassGrid classes={o.classes} t={t} />
      <h2 className="mt-7 mb-3 text-2xl">{t("teachers")}</h2>
      <div className="card overflow-x-auto"><table className="w-full"><thead className="border-b border-line"><tr>{(["name", "email", "classes"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead><tbody className="divide-y divide-line">{o.teachers.map((x) => <tr key={x.id}><td className="td font-semibold">{x.name}</td><td className="td">{x.email}</td><td className="td">{x.classes.map((c) => digits(c.class.grade, lang) + " " + c.class.section).sort().join(", ") || "–"}</td></tr>)}</tbody></table></div>
    </>
  );
}
