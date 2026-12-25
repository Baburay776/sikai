import Link from "next/link";
import { Avatar } from "@/components/art/Animals";
import { digits } from "@/lib/dates";
import { findStudents } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
export const metadata = { title: "Students" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [staff, { lang, t }, { q }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), searchParams]);
  const query = typeof q === "string" ? q.slice(0, 80) : "", list = await findStudents(staff, query);
  return (
    <>
      <h1 className="mb-1 text-3xl">{t("students")}</h1><p className="mb-4 text-muted">{query && `“${query}” · `}{t("studentsN", { n: list.length })} {query && <Link href="/teacher/students" className="ml-2 link">{t("viewAll")}</Link>}</p>
      {list.length === 0 ? <p className="card p-6">{t("noStudentsFound")}</p> : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map((s) => <li key={s.id}><Link href={`/teacher/students/${s.id}`} className="card flex items-center gap-3 p-4 hover:-translate-y-0.5"><Avatar name={s.avatar} /><span><b className="block text-lg leading-tight">{s.name}</b><span className="text-muted">{t("classN", { n: s.class.grade })} {s.class.section} · {digits(s.code, lang)}</span></span></Link></li>)}</ul>}
    </>
  );
}
