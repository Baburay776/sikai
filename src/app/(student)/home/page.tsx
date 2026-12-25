import Link from "next/link";
import { Avatar, Habre } from "@/components/art/Animals";
import { Icon, SUBJECT_COLOR } from "@/components/art/Icon";
import { Pic } from "@/components/art/Pic";
import { Scene } from "@/components/art/Scene";
import { LangToggle } from "@/components/ui/LangToggle";
import { ListenButton } from "@/components/ui/ListenButton";
import { adDate, bsDate, digits } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import { overview } from "@/server/play";
import { getT, requireStudent } from "@/server/session";
import { PhoneApp } from "@/components/app/PhoneApp";
import { ActivityRow } from "../ActivityRow";

export const metadata = { title: "Home" };
export default async function Home() {
  const student = await requireStudent();
  const [{ lang, t }, o] = await Promise.all([getT(), overview(student)]);
  const now = new Date(), doneToday = o.missions.filter((m) => m.doneToday).length, all = o.missions.length;
  const next = o.next, words = t(all > 0 && doneToday === all && !next ? "mascotDone" : o.finished ? "mascotBack" : "mascotNew");
  const spoken = [t("namaste", { name: student.name }), words, next && `${pick(next.subject, lang)}. ${pick(next, lang)}.`].filter(Boolean).join(" ");
  return (
    <>
      <header className="mb-5 flex flex-wrap items-center gap-3">
        <Avatar name={student.avatar} className="size-14" />
        <div className="mr-auto min-w-40"><h1 className="text-2xl sm:text-3xl">{t("namaste", { name: student.name })}</h1><p className="text-base text-muted">{o.grade && `${t("classN", { n: o.grade })} · `}{bsDate(now, lang)} · {adDate(now, lang)}</p></div>
        <ListenButton text={spoken} lang={lang} /><LangToggle lang={lang} />
      </header>
      <PhoneApp lang={lang} studentId={student.id} small />
      {all === 0 ? (
        <section className="card p-8 text-center"><Habre className="mx-auto w-40" wave /><p className="mt-4 text-xl">{t("noMissions")}</p></section>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          <section className="card relative isolate min-h-72 overflow-hidden">
            <Scene dusk={(o.grade ?? 1) >= 4} className="absolute inset-0 -z-10 size-full" />
            <div className="flex h-full flex-col justify-between gap-6 p-5 sm:p-6">
              <p className="max-w-sm self-start rounded-3xl rounded-bl-md bg-white px-5 py-3 text-lg font-semibold">{words}</p>
              <div className="flex items-end justify-between gap-2">
                {next ? (
                  <div className="max-w-md rounded-3xl bg-white/95 p-5">
                    <p className="text-base font-semibold text-muted">{pick(next.subject, lang)} · {t(next.template)}</p>
                    <h2 className="mb-3 text-3xl">{pick(next, lang)}</h2>
                    <Link href={`/play/${next.id}`} className="btn-main min-h-14 text-xl"><Icon name="play" />{t(next.open ? "continueMission" : "startMission")}</Link>
                  </div>
                ) : <Link href="/subjects" className="btn-main min-h-14 text-xl">{t("subjects")}</Link>}
                <Habre className="-mr-2 -mb-6 w-28 shrink-0 sm:w-44" wave={!!next} cheer={!next} />
              </div>
            </div>
          </section>
          <aside className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            <div className="card flex flex-col items-center justify-center gap-1 p-3 lg:flex-row lg:gap-4">
              <svg viewBox="0 0 80 80" className="size-16 lg:size-20" role="img" aria-label={t("missionsOf", { done: doneToday, total: all })}>
                <circle cx="40" cy="40" r="32" fill="none" stroke="var(--color-cream)" strokeWidth="11" />
                {doneToday > 0 && <circle cx="40" cy="40" r="32" fill="none" stroke="var(--color-leaf)" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(doneToday / all) * 201} 201`} transform="rotate(-90 40 40)" />}
                <text x="40" y="47" textAnchor="middle" className="fill-ink font-display text-xl font-bold">{digits(`${doneToday}/${all}`, lang)}</text>
              </svg>
              <span className="text-center text-base font-semibold">{t("todayProgress")}</span>
            </div>
            <Link href="/rewards" className="card flex flex-col items-center justify-center gap-1 p-3 lg:flex-row lg:gap-3"><Pic name="star" className="size-11" /><span className="text-center"><b className="block font-display text-3xl leading-none">{digits(o.stars, lang)}</b><span className="text-base">{t("myStars")}</span></span></Link>
            <div className="card flex flex-col items-center justify-center gap-1 p-3 lg:flex-row lg:gap-3"><Pic name="sun" className="size-11" /><span className="text-center"><b className="block font-display text-3xl leading-none">{digits(o.streak, lang)}</b><span className="text-base">{t("dayStreak")}</span></span></div>
          </aside>
          <section className="lg:col-span-2"><h2 className="mb-3 text-2xl">{t("todayMissions")}</h2><div className="grid gap-3 xl:grid-cols-3">{o.missions.map((m) => <ActivityRow key={m.id} a={m} lang={lang} t={t} tick />)}</div></section>
          <section className="lg:col-span-2">
            <h2 className="mb-3 text-2xl">{t("mySubjects")}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {o.subjects.map((s) => <Link key={s.key} href={`/subjects/${s.key}`} className="rounded-card p-4 shadow-card transition-transform hover:-translate-y-0.5" style={{ background: SUBJECT_COLOR[s.key] }}><Icon name={s.key} className="size-10" /><span className="mt-2 block font-display text-xl font-bold leading-tight">{pick(s, lang)}</span><span className="text-base">{digits(`${s.done}/${s.total}`, lang)}</span></Link>)}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
