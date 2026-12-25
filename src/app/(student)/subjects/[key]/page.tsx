import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, SubjectBadge } from "@/components/art/Icon";
import { pick } from "@/lib/i18n";
import { overview } from "@/server/play";
import { getT, requireStudent } from "@/server/session";
import { ActivityRow } from "../../ActivityRow";
export default async function Page({ params }: { params: Promise<{ key: string }> }) {
  const [{ key }, { lang, t }, o] = await Promise.all([params, getT(), requireStudent().then((s) => overview(s))]);
  const subject = o.subjects.find((s) => s.key === key);
  if (!subject) notFound();
  const list = o.activities.filter((a) => a.subjectKey === key), topics = [...new Map(list.map((a) => [a.topic.id, a.topic])).values()];
  return (
    <>
      <header className="mb-5 flex items-center gap-3"><Link href="/subjects" aria-label={t("back")} className="grid size-12 place-items-center rounded-full bg-paper shadow-card"><Icon name="back" /></Link><SubjectBadge name={key} /><h1 className="text-3xl">{pick(subject, lang)}</h1></header>
      {topics.map((topic) => <section key={topic.id} className="mb-6"><h2 className="mb-3 text-2xl">{pick(topic, lang)}</h2><div className="grid gap-3">{list.filter((a) => a.topic.id === topic.id).map((a) => <ActivityRow key={a.id} a={a} lang={lang} t={t} />)}</div></section>)}
    </>
  );
}
