import Link from "next/link";
import { Avatar, Habre } from "@/components/art/Animals";
import { bsDate } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import { myQueue } from "@/server/queue";
import { getT } from "@/server/session";
import { AssignButton } from "../../AssignButton";
import { FollowUpForm } from "./FollowUpForm";
export const metadata = { title: "Attention queue" };
export default async function Page() {
  const [{ lang, t }, queue] = await Promise.all([getT(), myQueue()]);
  return (
    <>
      <h1 className="mb-4 text-3xl">{t("attention")}</h1>
      {queue.length === 0 && <div className="card grid justify-items-center gap-2 p-8 text-center"><Habre className="w-40" cheer /><p className="text-xl">{t("allCalm")}</p></div>}
      <ol className="grid gap-4">
        {queue.map((i) => (
          <li key={i.key} id={i.student.id} className="card grid scroll-mt-4 gap-3 p-5" data-testid="alert">
            <div className="flex flex-wrap items-center gap-3"><Avatar name={i.student.avatar} /><div className="mr-auto"><h2 className="text-xl">{i.student.name}</h2><p className="text-muted">{t("classN", { n: i.student.class.grade })} {i.student.class.section}{i.kind === "topic" && ` · ${pick(i.topic.subject, lang)} · ${pick(i.topic, lang)}`}</p></div><Link href={`/teacher/students/${i.student.id}`} className="link">{t("seeAnswers")} →</Link></div>
            <p className="text-lg">{i.kind === "topic" ? <>{t("alertTopic", { misses: i.misses, recent: i.recent, topic: pick(i.topic, lang) })} {i.score !== null && t("alertMastery", { n: Math.round(i.score * 100) })}</> : t("alertQuiet", { n: i.days })}</p>
            <div className="rounded-2xl bg-cream/70 p-4"><b>{t("suggest")}: </b>{i.kind === "topic" ? <>{i.activity && t("suggestTopic", { topic: pick(i.topic, lang), activity: pick(i.activity, lang) })} {i.before && t("suggestBefore", { before: pick(i.before, lang) })}{i.activity && <div className="mt-3"><AssignButton activityId={i.activity.id} studentId={i.student.id} name={pick(i.activity, lang)} lang={lang} /></div>}</> : t("suggestQuiet")}</div>
            {i.notes.length > 0 && <ul className="border-l-4 border-line pl-3">{i.notes.map((n) => <li key={+n.at}>{n.note} <span className="text-sm text-muted">{t("noteBy", { by: n.by, when: bsDate(n.at, lang) })}</span></li>)}</ul>}
            <FollowUpForm studentId={i.student.id} topicId={i.kind === "topic" ? i.topic.id : null} lang={lang} />
          </li>
        ))}
      </ol>
    </>
  );
}
