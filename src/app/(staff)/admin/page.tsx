import { digits } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import { platformOverview } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
import { Stat } from "../Stat";
export const metadata = { title: "Platform" };
export default async function Page() {
  const [staff, { lang, t }] = await Promise.all([requireStaff("SUPER_ADMIN"), getT()]);
  const o = (await platformOverview(staff))!, sum = (k: "published" | "needsReview") => o.content.reduce((n, c) => n + c[k], 0);
  return (
    <>
      <h1 className="mb-4 text-3xl">{t("schools")}</h1>
      <div className="card mb-8 overflow-x-auto"><table className="w-full"><thead className="border-b border-line"><tr>{(["name", "schoolCode", "classes", "students"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead><tbody className="divide-y divide-line">{o.schools.map((s) => <tr key={s.id}><td className="td font-semibold">{pick(s, lang)}</td><td className="td">{s.code}</td><td className="td">{digits(s._count.classes, lang)}</td><td className="td">{digits(s._count.students, lang)}</td></tr>)}</tbody></table></div>
      <h2 className="mb-3 text-2xl">{t("content")}</h2>
      {sum("needsReview") > 0 && <p className="mb-4 rounded-2xl bg-cream p-4 font-semibold">{t("sampleNotice")}</p>}
      <div className="mb-4 grid grid-cols-2 gap-4 sm:max-w-lg"><Stat label={t("publishedQ")} value={digits(sum("published"), lang)} /><Stat label={t("needsReview")} value={digits(sum("needsReview"), lang)} /></div>
      <div className="card overflow-x-auto"><table className="w-full"><thead className="border-b border-line"><tr><th className="th" scope="col">{t("classes")}</th>{(["subject", "publishedQ", "needsReview"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead><tbody className="divide-y divide-line">{o.content.map((c) => <tr key={c.id}><td className="td">{t("classN", { n: c.grade })}</td><td className="td">{pick(c, lang)}</td><td className="td">{digits(c.published, lang)}</td><td className="td">{digits(c.needsReview, lang)}</td></tr>)}</tbody></table></div>
    </>
  );
}
