import Link from "next/link";
import { Icon, SubjectBadge } from "@/components/art/Icon";
import { Pic } from "@/components/art/Pic";
import { pick, type Lang, type T } from "@/lib/i18n";
import type { overview } from "@/server/play";
type Item = Awaited<ReturnType<typeof overview>>["missions"][number];
export type ActivityItem = Pick<Item, "id" | "nameEn" | "nameNe" | "subjectKey" | "questions" | "stars" | "lastDoneDay" | "doneToday"> & { why?: Item["why"] };
type Row = ActivityItem & { topic: { nameEn: string; nameNe: string } };

export function Stars({ n }: { n: number }) {
  return <span className="flex" role="img" aria-label={`${n} / 3 ★`}>{[1, 2, 3].map((i) => <span key={i} style={i > n ? { filter: "grayscale(1)", opacity: 0.25 } : undefined}><Pic name="star" className="size-6" /></span>)}</span>;
}
export function ActivityRow({ a, lang, t, tick = false, offline = false }: { a: Row; lang: Lang; t: T; tick?: boolean; offline?: boolean }) {
  const done = tick ? a.doneToday : a.lastDoneDay !== null;
  const cls = "card flex items-center gap-3 p-3 transition-transform hover:-translate-y-0.5 sm:gap-4 sm:p-4";
  const inner = (
    <>
      <SubjectBadge name={a.subjectKey} />
      <span className="min-w-0 flex-1">{a.why && <span className="mb-1 inline-block rounded-full bg-lavender px-2.5 text-sm font-semibold">{t(a.why === "teacher" ? "fromTeacher" : "reviseThis")}</span>}<span className="block font-display text-xl font-bold leading-tight">{pick(a, lang)}</span><span className="block text-base text-muted">{pick(a.topic, lang)} · {t("questionsCount", { n: a.questions })}</span></span>
      {done ? <span className="flex flex-col items-center"><Stars n={a.stars} /><span className="text-sm font-semibold text-[#3f7a3a]">{t("done")}</span></span>
        : <span className="grid size-12 shrink-0 place-items-center rounded-full bg-marigold"><Icon name="play" /></span>}
    </>
  );
  // Offline, only a whole page load can be answered from the phone.
  return offline ? <a href={`/offline?play=${a.id}`} className={cls}>{inner}</a> : <Link href={`/play/${a.id}`} className={cls}>{inner}</Link>;
}
