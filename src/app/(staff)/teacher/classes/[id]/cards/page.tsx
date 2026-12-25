import Link from "next/link";
import { notFound } from "next/navigation";
import { pick } from "@/lib/i18n";
import { classDetail } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
import { CardMaker } from "./CardMaker";
export const metadata = { title: "Login cards" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [staff, { lang, t }, { id }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), params]);
  const c = await classDetail(staff, id);
  if (!c) notFound();
  const name = `${t("classN", { n: c.grade })} ${c.section}`;
  return (
    <>
      <div className="no-print"><Link href={`/teacher/classes/${id}`} className="inline-flex min-h-11 items-center text-rust underline">{name}</Link><h1 className="mb-3 text-3xl">{t("loginCards")}</h1></div>
      <CardMaker classId={id} className={name} school={{ code: c.school.code, name: pick(c.school, lang) }} students={c.students.map(({ id, name, code, avatar }) => ({ id, name, code, avatar }))} lang={lang} />
    </>
  );
}
