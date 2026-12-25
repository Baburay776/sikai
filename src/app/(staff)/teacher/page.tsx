import Link from "next/link";
import { Avatar, Habre } from "@/components/art/Animals";
import { Building, WingedStar } from "@/components/art/Brand";
import { Icon, SubjectBadge } from "@/components/art/Icon";
import { Scene } from "@/components/art/Scene";
import { bsDate, digits } from "@/lib/dates";
import { pick, type Lang, type T } from "@/lib/i18n";
import { listClasses } from "@/server/staff";
import { dashboard } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
import { ClassPicker, percent } from "../bits";
import { WeekChart } from "../WeekChart";

export const metadata = { title: "Dashboard" };
const ago = (at: Date, now: Date, lang: Lang, t: T) => { const m = Math.floor((+now - +at) / 60_000); return m < 1 ? t("justNow") : m < 60 ? t("minAgo", { n: m }) : m < 1440 ? t("hoursAgo", { n: Math.floor(m / 60) }) : bsDate(at, lang); };

export default async function Page({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const [staff, { lang, t }, q] = await Promise.all([requireStaff("TEACHER"), getT(), searchParams]);
  const classes = await listClasses(staff);
  if (!classes.length) return <p className="card p-6 text-lg">{t("noClasses")}</p>;
  const chosen = classes.find((c) => c.id === q.class)?.id, now = new Date();
  const d = (await dashboard(staff, chosen, now))!;
  const hour = new Date(+now + (5 * 60 + 45) * 60_000).getUTCHours();
  const tiles = [
    { icon: "cap", tint: "#d5e6fb", label: t("totalStudents"), value: digits(d.students, lang), href: "/teacher/students" },
    { icon: "play", tint: "#e4dbfa", label: t("activeToday"), value: digits(d.activeToday, lang), note: t("playedOf", { n: d.students }) },
    { icon: "trophy", tint: "#ffe8b8", label: t("avgMastery"), value: d.mastery === null ? "–" : percent(d.mastery, lang), note: d.mastery === null ? t("notEnough") : undefined },
    { icon: "bell", tint: "#fbd9d3", label: t("needSupport"), value: digits(d.needSupport, lang), href: "/teacher/attention" },
  ];
  const head = (title: string, href?: string) => <div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-xl">{title}</h2>{href && <Link href={href} className="text-sm link">{t("viewAll")} →</Link>}</div>;
  const actions = [
    { href: "/teacher/activities", icon: "play", label: t("assignActivity"), tint: "#ebe4fc" }, { href: "/teacher/reports", icon: "reports", label: t("viewReports"), tint: "#dcf1d8" },
    { href: `/teacher/classes/${chosen ?? classes[0]!.id}/import`, icon: "students", label: t("addStudents"), tint: "#ffe9cc" }, { href: `/teacher/marks${chosen ? `?class=${chosen}` : ""}`, icon: "marks", label: t("enterMarks"), tint: "#dbeafb" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4">
      <section className="card relative isolate overflow-hidden">
        <Scene className="absolute inset-0 -z-10 size-full opacity-80" />
        <div className="flex items-end justify-between gap-2 pl-5 sm:pl-8">
          <div className="self-center py-6"><h1 className="text-2xl sm:text-4xl">{t(hour < 12 ? "goodMorning" : hour < 17 ? "goodAfternoon" : "goodEvening", { name: staff.name })}</h1><p className="my-2 max-w-md text-base sm:text-lg">{t("helpEvery")}</p><Link href="/teacher/attention" className="btn-main mt-1 text-base sm:text-lg">{t("viewQueue")}<Icon name="next" className="size-5" /></Link></div>
          <div className="flex shrink-0 items-end"><Habre className="-mb-3 w-28 sm:w-48" wave book /><Building name={staff.school ? pick(staff.school, lang) : ""} className="hidden h-44 w-60 xl:block" /></div>
        </div>
      </section>
      {classes.length > 1 && <ClassPicker classes={classes} value={chosen} t={t} all />}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map((x) => { const inner = <><span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: x.tint }}><Icon name={x.icon} className="size-8" /></span><span><span className="block text-base leading-tight">{x.label}</span><b className="block font-display text-3xl leading-tight">{x.value}</b>{x.note && <span className="block text-sm text-muted">{x.note}</span>}</span></>; const cls = "card flex flex-col items-center gap-2 p-4 text-center sm:flex-row sm:gap-4 sm:text-left"; return x.href ? <Link key={x.label} href={x.href} className={cls}>{inner}</Link> : <div key={x.label} className={cls}>{inner}</div>; })}
      </section>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr_1fr]">
        <section className="card min-w-0 p-5"><h2 className="text-xl">{t("classPerformance")}</h2><p className="mb-2 text-sm text-muted">{t("performanceNote")}</p><WeekChart week={d.week} lang={lang} /></section>
        <section className="card p-5">
          {head(t("subjectOverview"))}
          {d.mastery === null ? <p className="text-muted">{t("noMastery")}</p> : (
            <div className="grid gap-4">
              <div className="flex items-center gap-4"><svg viewBox="0 0 100 100" className="size-28 shrink-0" role="img" aria-label={`${t("overall")}: ${percent(d.mastery, lang)}`}><circle cx="50" cy="50" r="41" fill="none" stroke="var(--color-cream)" strokeWidth="13" /><circle cx="50" cy="50" r="41" fill="none" stroke="#e0700f" strokeWidth="13" strokeLinecap="round" strokeDasharray={`${d.mastery * 257.6} 258`} transform="rotate(-90 50 50)" /><text x="50" y="58" textAnchor="middle" className="fill-ink font-display text-2xl font-bold">{percent(d.mastery, lang)}</text></svg><p className="font-semibold">{t("overall")}<span className="block text-sm font-normal text-muted">{t("mastery")}</span></p></div>
              {d.subjects.map((s) => <div key={s.key}><div className="flex justify-between gap-2"><span>{pick(s, lang)}</span><b>{s.score === null ? <span className="text-sm font-normal text-muted">{t("notEnough")}</span> : percent(s.score, lang)}</b></div><div className="h-2.5 overflow-hidden rounded-full bg-cream">{s.score !== null && <div className="h-full rounded-full bg-[#e0700f]" style={{ width: `${s.score * 100}%` }} />}</div></div>)}
            </div>
          )}
        </section>
        <section className="card p-5">
          {head(t("topAttention"), "/teacher/attention")}
          {d.queue.length === 0 ? <p className="text-muted">{t("allCalm")}</p> : <ul className="grid gap-3">{d.queue.slice(0, 4).map((i) => <li key={i.key}><Link href={`/teacher/attention#${i.student.id}`} className="flex items-center gap-3"><Avatar name={i.student.avatar} className="size-11" /><span className="min-w-0 flex-1"><b className="block truncate">{i.student.name}</b><span className="block truncate text-sm text-muted">{i.kind === "topic" ? `${pick(i.topic, lang)} (${pick(i.topic.subject, lang)})` : t("classN", { n: i.student.class.grade })}</span></span><span className="shrink-0 rounded-full bg-[#fbd9cd] px-3 py-1 text-sm font-semibold text-[#8a2c0d]">{i.kind === "topic" ? t("missesOf", { misses: i.misses, recent: i.recent }) : t("daysQuiet", { n: i.days })}</span></Link></li>)}</ul>}
        </section>
        <section className="card min-w-0 p-5">
          {head(t("recentActivity"))}
          {d.recent.length === 0 ? <p className="text-muted">{t("noRecent")}</p> : <ul className="divide-y divide-line">{d.recent.map((r) => <li key={r.id} className="flex items-center gap-3 py-2"><SubjectBadge name={r.subjectKey} className="size-10" /><Link href={`/teacher/students/${r.student.id}`} className="min-w-0 flex-1 hover:underline">{t("finishedX", { name: r.student.name, what: pick(r.activity, lang) })}</Link><span className="shrink-0 text-sm text-muted">{ago(r.at, now, lang, t)}</span></li>)}</ul>}
        </section>
        <section className="card p-5">{head(t("quickActions"))}<div className="grid grid-cols-2 gap-3">{actions.map((a) => <Link key={a.href + a.icon} href={a.href} className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl p-3 text-center font-semibold leading-tight hover:-translate-y-0.5" style={{ background: a.tint }}><Icon name={a.icon} className="size-8" />{a.label}</Link>)}</div></section>
        <section className="card flex flex-col items-center p-5 text-center"><h2 className="text-xl">{t("classStars")}</h2><WingedStar className="my-1 w-44" /><p className="font-display text-4xl font-extrabold leading-none">{digits(d.stars, lang)}</p><p className="text-muted">{t("fromMissions", { n: d.missions })}</p></section>
      </div>
    </div>
  );
}
