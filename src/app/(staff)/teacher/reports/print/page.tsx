import Link from "next/link";
import { notFound } from "next/navigation";
import { TreeMark } from "@/components/art/Brand";
import { adDate, bsDate, digits } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import type { Band } from "@/lib/mastery";
import { heatmap, listMarks, reach, subjectsOf } from "@/server/teach";
import { getT, requireStaff } from "@/server/session";
import { PrintButton } from "../../../PrintButton";
export const metadata = { title: "Progress report" };
export default async function Page({ searchParams }: { searchParams: Promise<{ class?: string; student?: string; term?: string }> }) {
  const [staff, { lang, t }, q] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), searchParams]);
  const one = typeof q.student === "string" ? await reach(staff, q.student) : null, classId = one?.class.id ?? (typeof q.class === "string" ? q.class : "");
  const map = await heatmap(staff, classId);
  if (!map || (q.student && !one)) notFound();
  const term = [1, 2, 3, 4].includes(Number(q.term)) ? Number(q.term) : 1, students = one ? [one] : map.students;
  const [marks, subjects] = await Promise.all([listMarks(staff, one ? { studentId: one.id } : { classId }), students[0] ? subjectsOf(students[0].class.grade) : []]);
  const now = new Date(), school = staff.school!;
  return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center gap-2"><Link href="/teacher/reports" className="mr-4 link">← {t("reports")}</Link>{[1, 2, 3, 4].map((n) => <Link key={n} href={`?${one ? `student=${one.id}` : `class=${classId}`}&term=${n}`} aria-current={n === term ? "page" : undefined} className={`btn-sm ${n === term ? "bg-marigold" : ""}`}>{t("termN", { n })}</Link>)}<span className="ml-auto"><PrintButton label={t("print")} /></span></div>
      {students.map((s) => {
        const own = marks.filter((m) => m.student.id === s.id && m.term === term && m.approvedAt);
        const topics = (band: Band) => map.topics.filter((x) => map.cell(s.id, x.id)?.band === band).map((x) => `${pick(x, lang)} (${pick(x.subject, lang)})`).join(", ");
        const lines = ([["sumSecure", "secure"], ["sumDeveloping", "developing"], ["sumSupport", "support"]] as const).flatMap(([key, band]) => { const list = topics(band); return list ? [t(key, { list })] : []; });
        return (
          <article key={s.id} className="print-page card mx-auto mb-6 max-w-3xl p-8" data-testid="report">
            <header className="mb-5 flex items-center gap-4 border-b-2 border-orange pb-4"><TreeMark className="size-20" /><div><p className="font-display text-2xl font-bold leading-tight">{pick(school, lang)}</p><p className="text-muted">{lang === "ne" ? school.taglineNe : school.taglineEn}</p></div><p className="ml-auto text-right">{bsDate(now, lang)}<br /><span className="text-sm text-muted">{adDate(now, lang)}</span></p></header>
            <h1 className="text-2xl">{t("reportCard")} · {t("termN", { n: term })}</h1><p className="mb-5 text-lg"><b>{s.name}</b> · {t("classN", { n: s.class.grade })} {s.class.section} · {t("studentId")} {digits(s.code, lang)}</p>
            <h2 className="mb-1 text-lg">{t("officialMarks")}</h2>
            {own.length ? <table className="mb-5 w-full border border-line"><thead><tr>{(["subject", "titleField", "kind", "score"] as const).map((k) => <th key={k} className="th border-b border-line" scope="col">{t(k)}</th>)}</tr></thead><tbody>{own.map((m) => { const sub = subjects.find((x) => x.key === m.subjectKey); return <tr key={m.id}><td className="px-3 py-1.5">{sub ? pick(sub, lang) : m.subjectKey}</td><td className="px-3 py-1.5">{m.title}</td><td className="px-3 py-1.5">{t(m.kind)}</td><td className="px-3 py-1.5 font-bold">{digits(`${m.score} / ${m.outOf}`, lang)}</td></tr>; })}</tbody></table> : <p className="mb-5 text-muted">{t("noApproved")}</p>}
            <h2 className="mb-1 text-lg">{t("practiceSummary")}</h2>{(lines.length ? lines : [t("sumNone")]).map((l) => <p key={l}>{l}</p>)}
            <p className="mt-4 rounded-xl bg-cream p-3">{t("sumHome")}</p><p className="mt-3 text-sm text-muted">{t("promotionNote")}</p>
            <div className="mt-14 grid grid-cols-3 gap-6 text-center text-sm">{(["signTeacher", "signParent", "signHead"] as const).map((k) => <p key={k} className="border-t border-ink pt-1">{t(k)}</p>)}</div>
          </article>
        );
      })}
    </>
  );
}
