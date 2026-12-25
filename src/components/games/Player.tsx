"use client";
import { useEffect, useRef, useState } from "react";
import type { PlayActivity, SyncBody } from "@/server/play";
import { nextQuestion } from "@/lib/adapt";
import { chime } from "@/lib/audio";
import { isCorrect, type Response } from "@/lib/grading";
import { say, translator, type Lang } from "@/lib/i18n";
import { newId } from "@/lib/id";
import { starsFor } from "@/lib/rewards";
import { Habre } from "@/components/art/Animals";
import { Icon } from "@/components/art/Icon";
import { Pic } from "@/components/art/Pic";
import { Scene } from "@/components/art/Scene";
import { ListenButton } from "@/components/ui/ListenButton";
import { faceLabel, Visual } from "@/components/Visual";
import { MatchPairs } from "./MatchPairs";
import { PutInOrder } from "./PutInOrder";
import { Quiz } from "./Quiz";
import { useSaver } from "./useSaver";

export type PlayerProps = { studentId: string; activity: PlayActivity; lang: Lang; sound: boolean; dusk: boolean };

export function Player({ studentId, activity, lang, sound, dusk }: PlayerProps) {
  const t = translator(lang), { questions, lesson, subjectKey } = activity;
  const [run] = useState(() => ({ studentId, runId: activity.resume?.runId ?? newId(), activityId: activity.id, startedAt: new Date().toISOString() }));
  const before = activity.resume?.answered ?? [];
  const [todo] = useState(() => questions.filter((q) => !before.some((a) => a.questionId === q.id)));
  const [slide, setSlide] = useState(0);
  const [stage, setStage] = useState<"lesson" | "game" | "end">(todo.length === 0 ? "end" : before.length ? "game" : "lesson");
  const [results, setResults] = useState<boolean[]>([]); // this sitting, in order
  const [asked, setAsked] = useState<string[]>([]);
  const [q, setQ] = useState(todo[0]);
  const [right, setRight] = useState(before.filter((a) => a.correct).length);
  const saver = useSaver(run);
  const total = questions.length;

  // Every answer was saved last time, but the run was never closed: close it now.
  const finish = saver.finish;
  useEffect(() => { if (todo.length === 0) finish(right, total); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => { const more = nextQuestion(todo.filter((x) => !asked.includes(x.id)), results); if (more) setQ(more); else { chime("done", sound); setStage("end"); } };
  const status = (
    <span role="status" className="text-sm text-muted">
      {saver.state === "saving" ? t("saving") : saver.state === "saved" ? <span className="inline-flex items-center gap-1"><Icon name="check" className="size-4" />{t("saved")}</span> : saver.state === "waiting" ? t("notSaved") : saver.state === "signed-out" ? t("signInToSend") : saver.state === "refused" ? t("saveRefused") : ""}
      {saver.state === "waiting" && <button type="button" className="ml-2 min-h-11 font-semibold text-rust underline" onClick={saver.retry}>{t("tryNow")}</button>}
    </span>
  );
  const top = (progress: number) => (
    <header className="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 pt-4">
      <a href="/home" aria-label={t("leave")} title={t("leaveSaved")} className="grid size-12 shrink-0 place-items-center rounded-full bg-paper shadow-card"><Icon name="close" /></a>
      <div className="h-5 flex-1 overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={t("todayProgress")}>
        <div className="h-full rounded-full bg-leaf transition-[width] duration-500" style={{ width: `${Math.max(4, progress * 100)}%` }} />
      </div>
    </header>
  );

  if (stage === "lesson") {
    const s = lesson[slide]!, text = say(s.text, lang, subjectKey), last = slide === lesson.length - 1;
    return (
      <main className="flex min-h-dvh flex-col">
        {top(slide / lesson.length)}
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-5 px-4 py-6">
          <h1 className="text-center text-xl text-muted">{t("lesson")}: {lang === "ne" ? activity.topic.nameNe : activity.topic.nameEn}</h1>
          <section className="card relative overflow-hidden" aria-live="polite">
            <div className="relative grid min-h-64 place-items-center overflow-hidden px-4 pt-6 pb-10 sm:min-h-80">
              <Scene flags dusk={dusk} className="absolute inset-0 size-full opacity-90" />
              <div key={slide} className="relative animate-pop rounded-3xl bg-white/95 px-8 py-5"><Visual visual={s.visual} lang={lang} subjectKey={subjectKey} /></div>
            </div>
            <div className="relative flex items-center gap-3 p-4 sm:p-6">
              <Habre className="-mt-14 w-24 shrink-0 sm:w-32" wave={slide === 0} />
              <p className="flex-1 font-display text-2xl font-semibold leading-snug sm:text-3xl">{text}</p>
              <ListenButton text={text} lang={lang} />
            </div>
          </section>
          <div className="flex flex-wrap justify-center gap-3">
            {slide > 0 && <button type="button" className="btn-soft" onClick={() => setSlide(slide - 1)}><Icon name="back" />{t("previous")}</button>}
            {!last && <button type="button" className="btn-soft" onClick={() => setStage("game")}>{t("skipLesson")}</button>}
            <button type="button" className="btn-main min-w-40" onClick={() => (last ? setStage("game") : setSlide(slide + 1))}>{last ? t("playGame") : t("next")}<Icon name={last ? "play" : "next"} /></button>
          </div>
        </div>
      </main>
    );
  }

  if (stage === "end") {
    const stars = starsFor(right, total);
    return (
      <main className="relative grid min-h-dvh place-items-center overflow-hidden p-4">
        <Scene flags dusk={dusk} className="absolute inset-0 size-full" />
        <section className="card relative w-full max-w-lg p-6 text-center sm:p-8">
          <Habre className="mx-auto -mt-24 w-44 animate-float" cheer />
          <h1 className="mt-2 text-4xl">{t("great")}</h1>
          <div className="my-4 flex justify-center gap-2" role="img" aria-label={`${stars} / 3 ★`}>
            {[1, 2, 3].map((n) => <span key={n} className="animate-pop" style={{ animationDelay: `${n * 0.18}s`, ...(n > stars && { filter: "grayscale(1)", opacity: 0.25 }) }}><Pic name="star" className="size-18" /></span>)}
          </div>
          <p className="text-xl">{t("resultLine", { right, total })}</p>
          <p className="mt-1 text-lg text-muted">{t("resultKind")}</p>
          <div className="my-4 min-h-6">{status}</div>
          <div className="flex flex-wrap justify-center gap-3">
            {/* Full page loads, so the next screen always shows saved results. */}
            <a href={`/play/${activity.id}`} className="btn-soft">{t("playAgain")}</a>
            <a href="/home" className="btn-main">{t("goHome")}</a>
          </div>
        </section>
      </main>
    );
  }

  if (!q) return null;
  const number = before.length + asked.length + (asked.includes(q.id) ? 0 : 1);
  return (
    <main className="flex min-h-dvh flex-col">
      {top((number - 1) / total)}
      <Question
        key={q.id} question={q} lang={lang} sound={sound} subjectKey={subjectKey} label={t("questionOf", { n: number, total })} status={status} onNext={next}
        onAnswered={(a, ok) => {
          if (ok) setRight(right + 1);
          setResults([...results, ok]); setAsked([...asked, q.id]);
          saver.add(a, ok);
          if (asked.length + 1 === todo.length) saver.finish(right + (ok ? 1 : 0), total);
        }}
      />
    </main>
  );
}

type Mood = "none" | "yes" | "gotIt" | "almost" | "together";

function Question({ question, lang, sound, subjectKey, label, status, onAnswered, onNext }: {
  question: PlayActivity["questions"][number]; lang: Lang; sound: boolean; subjectKey: string; label: string; status: React.ReactNode;
  onAnswered: (a: SyncBody["attempts"][number], correct: boolean) => void; onNext: () => void;
}) {
  const t = translator(lang), p = question.payload;
  const [started] = useState(() => Date.now());
  const first = useRef<{ r: Response; ms: number } | null>(null);
  const misses = useRef(0);
  const hinted = useRef(false);
  const [hint, setHint] = useState(false);
  const [mood, setMood] = useState<Mood>("none");
  const solved = mood === "yes" || mood === "gotIt";
  const prompt = say(p.prompt, lang, subjectKey);
  const spoken = p.kind === "choice" ? `${prompt} ${p.options.map((o) => faceLabel(o, lang, subjectKey)).join(", ")}` : prompt;
  const game = {
    lang, subjectKey,
    onFirst: (r: Response) => { first.current ??= { r, ms: Date.now() - started }; },
    onMiss: (stuck: boolean) => { misses.current++; setHint(true); setMood(stuck ? "together" : "almost"); chime("try", sound); },
    onSolved: () => {
      const { r, ms } = first.current!;
      setMood(misses.current ? "gotIt" : "yes");
      chime("good", sound);
      onAnswered({ id: newId(), questionId: question.id, response: r, timeMs: ms, hints: hinted.current ? 1 : 0, retries: misses.current, answeredAt: new Date().toISOString() }, isCorrect(p, r));
    },
  };
  return (
    <>
      <div data-question={question.id} className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5">
        <div className="flex items-center justify-between gap-3"><p className="text-base text-muted">{label}</p>{status}</div>
        <div className="flex items-center justify-center gap-3">
          <h1 className="text-center text-2xl sm:text-3xl">{prompt}</h1>
          <ListenButton text={spoken} lang={lang} />
        </div>
        {p.visual && <div className="mx-auto max-w-full"><Visual visual={p.visual} lang={lang} subjectKey={subjectKey} /></div>}
        {p.kind === "choice" ? <Quiz payload={p} {...game} /> : p.kind === "pairs" ? <MatchPairs payload={p} {...game} /> : <PutInOrder payload={p} {...game} />}
      </div>
      <footer className="sticky bottom-0 border-t-2 border-line bg-paper">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Habre className="hidden w-16 shrink-0 sm:block" cheer={solved} />
          <div aria-live="polite" className="min-h-12 flex-1">
            {mood !== "none" && <p className="font-display text-xl font-bold">{t(mood)}</p>}
            {solved ? p.explain && <p className="text-lg">{say(p.explain, lang, subjectKey)}</p> : hint && <p className="text-lg">{say(p.hint, lang, subjectKey)}</p>}
          </div>
          {solved ? <button type="button" className="btn-main" onClick={onNext} autoFocus>{t("next")}<Icon name="next" /></button>
            : !hint && <button type="button" className="btn-soft" onClick={() => { hinted.current = true; setHint(true); }}><Icon name="hint" />{t("hint")}</button>}
        </div>
      </footer>
    </>
  );
}
