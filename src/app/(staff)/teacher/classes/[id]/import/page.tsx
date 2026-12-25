import Link from "next/link";
import { notFound } from "next/navigation";
import { classDetail } from "@/server/staff";
import { getT, requireStaff } from "@/server/session";
import { ImportForm } from "./ImportForm";
export const metadata = { title: "Add students" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [staff, { lang, t }, { id }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), params]);
  const c = await classDetail(staff, id);
  if (!c) notFound();
  return <><Link href={`/teacher/classes/${id}`} className="link">{t("classN", { n: c.grade })} {c.section}</Link><h1 className="mb-4 text-3xl">{t("addStudents")}</h1><ImportForm classId={id} lang={lang} /></>;
}
