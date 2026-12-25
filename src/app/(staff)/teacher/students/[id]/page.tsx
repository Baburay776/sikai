import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/art/Animals";
import { faceLabel } from "@/components/Visual";
import { payloadSchema, type Payload } from "@/lib/content-schema";
import { bsDate, digits, nepalTime } from "@/lib/dates";
import { responseSchema, type Response } from "@/lib/grading";
import { pick, say, type Lang } from "@/lib/i18n";
import { studentEvidence } from "@/server/staff";
import { heatmap, listMarks, subjectsOf } from "@/server/teach";
import { BandChip } from "../../../bits";
import { MarkTable } from "../../../MarkTable";
import { getT, requireStaff } from "@/server/session";

/** What the child actually chose first, in words. */
function firstAnswer(p: Payload, r: Response, lang: Lang, subject: string) {
  if (p.kind === "choice" && r.kind === "choice") return p.options[r.choice] ? faceLabel(p.options[r.choice]!, lang, subject) : "–";
  if (p.kind === "order" && r.kind === "order") return r.order.map((i) => (p.items[i] ? faceLabel(p.items[i]!, lang, subject) : "?")).join(" → ");
  if (p.kind === "pairs" && r.kind === "pairs") {
    const first = new Map<number, number>();
    for (const [l, x] of r.moves) if (!first.has(l)) first.set(l, x);
    return [...first].map(([l, x]) => `${p.pairs[l] ? faceLabel(p.pairs[l]!.left, lang, subject) : "?"} = ${p.pairs[x] ? faceLabel(p.pairs[x]!.right, lang, subject) : "?"}`).join("; ");
  }
  return "–";
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [staff, { lang, t }, { id }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN"), getT(), params]);
  const e = await studentEvidence(staff, id);
  if (!e) notFound();
  const [map, marks, subjects] = await Promise.all([heatmap(staff, e.class.id), listMarks(staff, { studentId: id }), subjectsOf(e.class.grade)]);
  return (
    <>
      <Link href={`/teacher/classes/${e.class.id}`} className="link">{t("classN", { n: e.class.grade })} {e.class.section}</Link>
      <div className="mb-5 flex flex-wrap items-center gap-3"><Avatar name={e.student.avatar} className="size-14" /><div><h1 className="text-3xl">{e.student.name}</h1><p className="text-muted">{t("studentId")}: {digits(e.student.code, lang)}</p></div><Link href={`/teacher/reports/print?student=${id}`} className="btn-soft ml-auto">{t("reportCard")}</Link></div>
      {e.total === 0 ? <p className="card p-6 text-lg">{t("noAnswers")}</p> : (
        <>
          <h2 className="mb-2 text-xl">{t("byTopic")}</h2>
          <div className="card mb-6 overflow-x-auto"><table className="w-full"><thead className="border-b border-line"><tr>{(["subject", "topic", "mastery", "firstTry"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">{e.topics.map((x) => <tr key={x.id}><td className="td">{pick(x.subject, lang)}</td><td className="td">{pick(x, lang)}</td><td className="td"><BandChip band={map?.cell(id, x.id)?.band ?? null} score={map?.cell(id, x.id)?.score ?? null} lang={lang} t={t} /></td><td className="td">{digits(`${x.right} / ${x.answered}`, lang)}</td></tr>)}</tbody></table></div>
          <h2 className="text-xl">{t("recentAnswers")}</h2><p className="mb-2 text-muted">{t("practiceOnly")} {e.total > e.attempts.length && t("showingLatest", { n: e.attempts.length })}</p>
          <div className="card overflow-x-auto"><table className="w-full min-w-4xl"><thead className="border-b border-line"><tr>{(["when", "topic", "question", "firstAnswer", "firstTry", "hintsUsed", "retries", "time"] as const).map((k) => <th key={k} className="th" scope="col">{t(k)}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {e.attempts.map((a) => {
                const p = payloadSchema.parse(a.question.payload), topic = a.objective.topic, key = topic.unit.subject.key;
                return (
                  <tr key={a.id}>
                    <td className="td text-sm whitespace-nowrap">{bsDate(a.answeredAt, lang)}<br />{nepalTime(a.answeredAt, lang)}</td><td className="td">{pick(topic, lang)}</td><td className="td">{say(p.prompt, lang, key)}</td>
                    <td className="td">{firstAnswer(p, responseSchema.parse(a.response), lang, key)}</td>
                    <td className="td"><span className={`rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap ${a.correct ? "bg-[#e0f1da] text-[#2c5d28]" : "bg-cream text-[#7a4300]"}`}>{t(a.correct ? "right" : "notYet")}</span></td>
                    <td className="td">{digits(a.hints, lang)}</td><td className="td">{digits(a.retries, lang)}</td><td className="td whitespace-nowrap">{t("seconds", { n: Math.max(1, Math.round(a.timeMs / 1000)) })}</td>
                  </tr>
                );
              })}
            </tbody></table></div>
        </>
      )}
      <h2 className="mt-7 mb-2 text-xl">{t("officialMarks")}</h2>
      <MarkTable names={false} marks={marks.map((m) => { const x = subjects.find((k) => k.key === m.subjectKey); return { ...m, student: "", subject: x ? pick(x, lang) : m.subjectKey, approved: !!m.approvedAt }; })} lang={lang} />
    </>
  );
}
