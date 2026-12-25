import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/art/Animals";
import { bsDate, digits, nepalTime } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import { classDetail } from "@/server/staff";
import { heatmap } from "@/server/teach";
import { BAND, percent } from "../../../bits";
import { getT, requireStaff } from "@/server/session";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [staff, { lang, t }, { id }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), params]);
  const c = await classDetail(staff, id);
  if (!c) notFound();
  const map = (await heatmap(staff, id))!;
  return (
    <>
      <Link href="/teacher/classes" className="link">{t("classes")}</Link>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{t("classN", { n: c.grade })} {c.section}</h1><div className="flex flex-wrap gap-3"><Link href={`/teacher/classes/${id}/import`} className="btn-soft">{t("addStudents")}</Link><Link href={`/teacher/classes/${id}/cards`} className="btn-main">{t("loginCards")}</Link></div></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-2xl">
          <thead className="border-b border-line"><tr>{(["name", "studentId", "missionsDone", "answers", "firstTry", "lastActive"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {c.students.map((s) => (
              <tr key={s.id}>
                <td className="td"><Link href={`/teacher/students/${s.id}`} className="flex items-center gap-3 font-semibold text-link hover:underline"><Avatar name={s.avatar} className="size-9" />{s.name}</Link></td>
                <td className="td">{digits(s.code, lang)}</td><td className="td">{digits(s.missions, lang)}</td><td className="td">{digits(s.answered, lang)}</td>
                <td className="td">{s.answered ? digits(`${s.right} / ${s.answered}`, lang) : "–"}</td>
                <td className="td">{s.lastActive ? `${bsDate(s.lastActive, lang)}, ${nepalTime(s.lastActive, lang)}` : t("never")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-7 text-2xl">{t("heatmap")}</h2><p className="mb-3 text-muted">{t(map.topics.length ? "heatmapNote" : "noMastery")}</p>
      {map.topics.length > 0 && (
        <div className="card overflow-x-auto"><table className="w-full border-separate border-spacing-1">
          <thead><tr><th className="th" scope="col">{t("name")}</th>{map.topics.map((x) => <th key={x.id} className="th min-w-28 text-center" scope="col">{pick(x, lang)}<span className="block font-normal">{pick(x.subject, lang)}</span></th>)}</tr></thead>
          <tbody>{map.students.map((s) => <tr key={s.id}><th scope="row" className="px-3 py-2 text-left font-semibold"><Link href={`/teacher/students/${s.id}`} className="text-link hover:underline">{s.name}</Link></th>{map.topics.map((x) => { const m = map.cell(s.id, x.id); return <td key={x.id} className={`rounded-xl px-2 py-2 text-center text-sm ${m?.band ? BAND[m.band] : "text-muted"}`}>{m?.band ? <><b className="text-base">{percent(m.score!, lang)}</b><br />{t(`band_${m.band}`)}</> : "–"}</td>; })}</tr>)}</tbody>
        </table></div>
      )}
    </>
  );
}
