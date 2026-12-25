import { pick } from "@/lib/i18n";
import { classDetail, listClasses } from "@/server/staff";
import { listMarks, subjectsOf } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
import { ClassPicker } from "../../bits";
import { MarkTable } from "../../MarkTable";
import { MarkForm } from "./MarkForm";
export const metadata = { title: "Marks" };
export default async function Page({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const [staff, { lang, t }, q] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), searchParams]);
  const classes = await listClasses(staff), cls = classes.find((c) => c.id === q.class) ?? classes[0];
  if (!cls) return <p className="card p-6">{t("noClasses")}</p>;
  const [detail, subjects, marks] = await Promise.all([classDetail(staff, cls.id), subjectsOf(cls.grade), listMarks(staff, { classId: cls.id })]);
  const name = (key: string) => { const s = subjects.find((x) => x.key === key); return s ? pick(s, lang) : key; };
  return (
    <>
      <h1 className="text-3xl">{t("marks")}</h1><p className="mb-3 text-muted">{t("marksNote")}</p><div className="mb-4"><ClassPicker classes={classes} value={cls.id} t={t} /></div>
      <MarkForm key={cls.id} classId={cls.id} students={detail!.students} subjects={subjects.map((s) => ({ key: s.key, name: pick(s, lang) }))} lang={lang} />
      <MarkTable marks={marks.map((m) => ({ ...m, student: m.student.name, subject: name(m.subjectKey), approved: !!m.approvedAt }))} lang={lang} />
    </>
  );
}
