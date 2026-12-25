import { getT, requireStudent } from "@/server/session";
import { gradeOf } from "@/server/play";
import { Keeper } from "@/components/app/Keeper";
import { Nav } from "./Nav";
export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const student = await requireStudent();
  const [{ lang, t }, grade] = await Promise.all([getT(), gradeOf(student)]);
  const items = [{ href: "/home", icon: "home", label: t("home") }, { href: "/subjects", icon: "subjects", label: t("subjects") }, { href: "/rewards", icon: "rewards", label: t("rewards") }, { href: "/settings", icon: "settings", label: t("settings") }];
  return (
    <div data-band={(grade ?? 1) >= 4 ? "quest" : "young"} data-calm={student.calmMotion} className="min-h-dvh bg-ivory">
      <div className="mx-auto flex max-w-6xl gap-6 px-4 pt-4 pb-28 md:pb-8"><div className="contents"><Nav items={items} /></div><main className="min-w-0 flex-1"><Keeper key={student.id} studentId={student.id} lang={lang} />{children}</main></div>
    </div>
  );
}
