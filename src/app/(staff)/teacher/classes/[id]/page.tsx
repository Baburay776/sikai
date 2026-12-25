import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/art/Animals";
import { bsDate, digits, nepalTime } from "@/lib/dates";
import { classDetail } from "@/server/staff";
import { getT, requireStaff, staffHome } from "@/server/session";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [staff, { lang, t }, { id }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), params]);
  const c = await classDetail(staff, id);
  if (!c) notFound();
  return (
    <>
      <Link href={staffHome(staff.role)} className="inline-flex min-h-11 items-center text-rust underline">{t("classes")}</Link>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{t("classN", { n: c.grade })} {c.section}</h1><Link href={`/teacher/classes/${id}/cards`} className="btn-main">{t("loginCards")}</Link></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-2xl">
          <thead className="border-b border-line"><tr>{(["name", "studentId", "missionsDone", "answers", "firstTry", "lastActive"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {c.students.map((s) => (
              <tr key={s.id}>
                <td className="td"><Link href={`/teacher/students/${s.id}`} className="flex items-center gap-3 font-semibold text-rust underline"><Avatar name={s.avatar} className="size-9" />{s.name}</Link></td>
                <td className="td">{digits(s.code, lang)}</td><td className="td">{digits(s.missions, lang)}</td><td className="td">{digits(s.answered, lang)}</td>
                <td className="td">{s.answered ? digits(`${s.right} / ${s.answered}`, lang) : "–"}</td>
                <td className="td">{s.lastActive ? `${bsDate(s.lastActive, lang)}, ${nepalTime(s.lastActive, lang)}` : t("never")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-muted">{t("practiceOnly")}</p>
    </>
  );
}
