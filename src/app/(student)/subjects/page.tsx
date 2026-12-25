import Link from "next/link";
import { SubjectBadge } from "@/components/art/Icon";
import { pick } from "@/lib/i18n";
import { overview } from "@/server/play";
import { getT, requireStudent } from "@/server/session";
export const metadata = { title: "Subjects" };
export default async function Page() {
  const [{ lang, t }, o] = await Promise.all([getT(), requireStudent().then((s) => overview(s))]);
  return (
    <>
      <h1 className="mb-4 text-3xl">{t("mySubjects")}</h1>
      {o.subjects.length === 0 && <p className="card p-6 text-xl">{t("noMissions")}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {o.subjects.map((s) => (
          <Link key={s.key} href={`/subjects/${s.key}`} className="card flex items-center gap-4 p-4 hover:-translate-y-0.5">
            <SubjectBadge name={s.key} className="size-18" />
            <span className="flex-1"><span className="block font-display text-2xl font-bold leading-tight">{pick(s, lang)}</span><span className="text-base text-muted">{t("missionsOf", { done: s.done, total: s.total })}</span>
              <span className="mt-2 block h-3 overflow-hidden rounded-full bg-cream"><span className="block h-full rounded-full bg-leaf" style={{ width: `${(s.done / s.total) * 100}%` }} /></span></span>
          </Link>
        ))}
      </div>
    </>
  );
}
