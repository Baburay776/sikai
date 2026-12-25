import { notFound } from "next/navigation";
import { PlayerLoader } from "@/components/games/PlayerLoader";
import { gradeOf, openActivity } from "@/server/play";
import { getLang, requireStudent } from "@/server/session";
export const metadata = { title: "Mission" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [student, { id }, lang] = await Promise.all([requireStudent(), params, getLang()]);
  const [activity, grade] = await Promise.all([openActivity(student, id), gradeOf(student)]);
  if (!activity) notFound();
  const quest = (grade ?? 1) >= 4;
  return <div data-band={quest ? "quest" : "young"} data-calm={student.calmMotion} className="bg-ivory"><PlayerLoader studentId={student.id} activity={activity} lang={lang} sound={student.sound} dusk={quest} /></div>;
}
