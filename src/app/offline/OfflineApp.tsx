"use client";
import { useCallback, useEffect, useState } from "react";
import { ActivityRow } from "@/app/(student)/ActivityRow";
import { Avatar, Habre } from "@/components/art/Animals";
import { Scene } from "@/components/art/Scene";
import { LeaveButton } from "@/components/app/LeaveButton";
import { Play } from "@/components/games/Play";
import { nepalDay } from "@/lib/dates";
import { pick, translator, type Lang } from "@/lib/i18n";
import { flush, getPack, isSignedOut, progressOf, waitingCount, type SavedPack, type Sent } from "@/lib/outbox";

type State = { pack: SavedPack | null; lang: Lang; play: string | null; progress: Awaited<ReturnType<typeof progressOf>>; waiting: number };
export function OfflineApp() {
  const [s, setS] = useState<State | null>(null), [online, setOnline] = useState(false), [sent, setSent] = useState<Sent | null>(null);
  const load = useCallback(async () => {
    const lang: Lang = /(?:^|; )sikai_lang=ne/.test(document.cookie) || (!document.cookie.includes("sikai_lang") && document.documentElement.lang === "ne") ? "ne" : "en";
    const pack = (await isSignedOut()) ? null : ((await getPack()) ?? null), id = pack?.student.id;
    document.documentElement.lang = lang;
    setS({ pack, lang, play: new URLSearchParams(location.search).get("play"), progress: id ? await progressOf(id) : new Map(), waiting: id ? await waitingCount(id) : 0 });
    if (navigator.onLine && id) { const r = await flush(id); setSent(r); setOnline(r !== "waiting"); setS((x) => x && { ...x }); }
    else if (navigator.onLine) setOnline(true);
  }, []);
  useEffect(() => {
    const go = () => void load().catch(() => setS({ pack: null, lang: "en", play: null, progress: new Map(), waiting: 0 })), off = () => setOnline(false);
    go();
    window.addEventListener("online", go); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", go); window.removeEventListener("offline", off); };
  }, [load]);
  if (!s) return <main className="grid min-h-dvh place-items-center"><Habre className="w-36 animate-float" /></main>;
  const { pack, lang, progress } = s, t = translator(lang);
  const banner = online && <p role="status" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[#e3f3de] p-4 text-lg font-semibold">{t("backOnline")} {sent === "signed-out" && t("signInToSend")}<a href="/home" className="btn-main ml-auto">{t("goHome")}</a></p>;
  if (!pack) return <main className="relative grid min-h-dvh place-items-center p-4"><Scene className="fixed inset-0 size-full" /><section className="card relative max-w-md p-6 text-center"><Habre className="mx-auto w-40" /><p className="my-4 text-xl">{t("offlineFirst")}</p>{online && <a href="/login" className="btn-main">{t("studentLogin")}</a>}</section></main>;
  const quest = (pack.student.grade ?? 1) >= 4, frame = { "data-band": quest ? "quest" : "young", "data-calm": pack.student.calmMotion, className: "min-h-dvh bg-ivory" };
  const playing = pack.activities.find((a) => a.id === s.play);
  if (playing) return <div {...frame}><Play offline key={playing.id} studentId={pack.student.id} activity={playing} lang={lang} sound={pack.student.sound} dusk={quest} /></div>;
  const today = nepalDay(new Date());
  const rows = pack.activities.map((a) => {
    const done = progress.get(a.id)?.done, stars = Math.max(a.stars, done?.stars ?? 0);
    return { ...a, questions: a.questions.length, stars, lastDoneDay: stars ? today : null, doneToday: done?.day === today || (pack.day === today && !!pack.missions.find((m) => m.id === a.id)?.doneToday) };
  });
  const missions = pack.missions.flatMap((m) => rows.find((r) => r.id === m.id) ?? []), others = rows.filter((r) => !missions.includes(r));
  return (
    <div {...frame}><main className="mx-auto max-w-3xl px-4 py-5">
      <header className="mb-4 flex items-center gap-3"><Avatar name={pack.student.avatar} className="size-14" /><h1 className="text-2xl">{t("namaste", { name: pack.student.name })}</h1></header>
      {banner || <section className="card relative isolate mb-5 flex items-end justify-between overflow-hidden pl-5"><Scene dusk={quest} className="absolute inset-0 -z-10 size-full opacity-80" /><div role="status" className="my-5 rounded-3xl bg-white/95 px-4 py-3 text-lg font-semibold">{s.play && <p>{t("offlineMissing")}</p>}{t("offlineNow")}{s.waiting > 0 && <p className="text-base font-normal text-muted">{t("answersWaiting", { n: s.waiting })}</p>}</div><Habre className="-mb-4 w-28 shrink-0" wave /></section>}
      <h2 className="mb-3 text-2xl">{t("todayMissions")}</h2><div className="mb-6 grid gap-3">{missions.map((a) => <ActivityRow key={a.id} a={a} lang={lang} t={t} tick offline />)}</div>
      <h2 className="mb-3 text-2xl">{t("mySubjects")}</h2><div className="mb-8 grid gap-3">{others.map((a) => <div key={a.id}><p className="mb-1 pl-2 text-sm font-semibold text-muted">{pick(a.subject, lang)}</p><ActivityRow a={a} lang={lang} t={t} offline /></div>)}</div>
      <LeaveButton studentId={pack.student.id} name={pack.student.name} lang={lang} onOffline={() => setS({ ...s, pack: null })} />
    </main></div>
  );
}
