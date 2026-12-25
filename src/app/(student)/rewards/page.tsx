import { Icon, SubjectBadge } from "@/components/art/Icon";
import { Pic } from "@/components/art/Pic";
import { digits } from "@/lib/dates";
import { pick } from "@/lib/i18n";
import { overview } from "@/server/play";
import { getT, requireStudent } from "@/server/session";
export const metadata = { title: "Rewards" };
export default async function Page() {
  const [{ lang, t }, o] = await Promise.all([getT(), requireStudent().then((s) => overview(s))]);
  return (
    <>
      <h1 className="mb-4 text-3xl">{t("rewards")}</h1>
      <section className="card mb-6 flex items-center gap-4 p-5"><Pic name="star" className="size-20" /><div><p className="font-display text-5xl font-extrabold leading-none">{digits(o.stars, lang)}</p><p className="text-lg">{o.stars ? t("myStars") : t("noProgress")}</p></div></section>
      <h2 className="mb-3 text-2xl">{t("badges")}</h2>
      <ul className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {o.badges.map((b) => (
          <li key={b.key} className="card flex flex-col items-center gap-2 p-4 text-center">
            <span className={`grid size-20 place-items-center rounded-full border-4 ${b.earned ? "animate-pop border-[#d98f12] bg-marigold" : "border-dashed border-line bg-ivory text-[#c9ad83]"}`}><Icon name={b.icon} className="size-10" /></span>
            <span className="font-display text-lg font-bold leading-tight">{t(`badge_${b.key}`)}</span>
            <span className="text-base text-muted">{b.earned ? t("earned") : digits(`${b.have} / ${b.need}`, lang)}</span>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 text-2xl">{t("progressBySubject")}</h2>
      <div className="card grid gap-4 p-5">{o.subjects.map((s) => <div key={s.key} className="flex items-center gap-3"><SubjectBadge name={s.key} className="size-11" /><div className="flex-1"><div className="flex justify-between text-lg"><span>{pick(s, lang)}</span><span>{digits(`${s.done}/${s.total}`, lang)}</span></div><div className="h-4 overflow-hidden rounded-full bg-cream"><div className="h-full rounded-full bg-leaf" style={{ width: `${(s.done / s.total) * 100}%` }} /></div></div></div>)}</div>
    </>
  );
}
