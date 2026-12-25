import { pick } from "@/lib/i18n";
import { classDetail, listClasses } from "@/server/staff";
import { activitiesFor } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
import { ClassPicker } from "../../bits";
import { ActivityList } from "./ActivityList";
export const metadata = { title: "Activities" };
export default async function Page({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const [staff, { lang, t }, q] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), searchParams]);
  const classes = await listClasses(staff), cls = classes.find((c) => c.id === q.class) ?? classes[0];
  if (!cls) return <p className="card p-6">{t("noClasses")}</p>;
  const [all, detail] = await Promise.all([activitiesFor(staff), classDetail(staff, cls.id)]);
  const list = all.filter((a) => a.topic.unit.subject.grade.grade === cls.grade).map((a) => ({ id: a.id, name: pick(a, lang), topic: pick(a.topic, lang), subject: pick(a.topic.unit.subject, lang), subjectKey: a.topic.unit.subject.key, template: a.template, questions: a._count.questions }));
  return <><h1 className="mb-3 text-3xl">{t("activities")}</h1><div className="mb-4 grid gap-3"><ClassPicker classes={classes} value={cls.id} t={t} /><p className="rounded-2xl bg-cream p-3">{t("sampleNotice")}</p></div><ActivityList key={cls.id} activities={list} students={detail!.students.map(({ id, name, code }) => ({ id, name, code }))} lang={lang} /></>;
}
