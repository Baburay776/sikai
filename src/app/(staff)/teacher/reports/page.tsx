import Link from "next/link";
import { listClasses } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
export const metadata = { title: "Reports" };
export default async function Page() {
  const [staff, { t }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT()]);
  const classes = await listClasses(staff);
  return (
    <>
      <h1 className="text-3xl">{t("reports")}</h1><p className="mb-5 text-lg text-muted">{t("reportsIntro")}</p>
      {!classes.length && <p className="card p-6">{t("noClasses")}</p>}
      <div className="grid gap-4 lg:grid-cols-2">{classes.map((c) => (
        <section key={c.id} className="card p-5"><h2 className="mb-2 text-2xl">{t("classN", { n: c.grade })} {c.section}</h2><p className="font-semibold">{t("printClass")}</p><div className="mt-1 mb-3 flex flex-wrap gap-2">{[1, 2, 3, 4].map((n) => <Link key={n} href={`/teacher/reports/print?class=${c.id}&term=${n}`} className="btn-sm">{t("termN", { n })}</Link>)}</div><a className="mr-5 link" href={`/teacher/reports/csv?class=${c.id}&kind=progress`} download>{t("progressCsv")}</a><a className="link" href={`/teacher/reports/csv?class=${c.id}&kind=marks`} download>{t("marksCsv")}</a></section>))}</div>
    </>
  );
}
