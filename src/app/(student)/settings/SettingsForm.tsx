"use client";
import { useTransition } from "react";
import { saveSettingsAction } from "@/app/actions";
import { Avatar } from "@/components/art/Animals";
import { AVATARS } from "@/components/art/avatarNames";
import { translator, type Lang } from "@/lib/i18n";

export function SettingsForm({ lang, sound, calmMotion, avatar }: { lang: Lang; sound: boolean; calmMotion: boolean; avatar: string }) {
  const t = translator(lang), [busy, start] = useTransition();
  const save = (v: object) => start(() => saveSettingsAction(v));
  const toggle = (label: string, on: boolean, field: string, help?: string) => (
    <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={() => save({ [field]: !on })} className="flex min-h-16 w-full items-center justify-between gap-4 text-left text-xl">
      <span>{label}{help && <span className="block text-base text-muted">{help}</span>}</span>
      <span className="flex items-center gap-3 text-base font-semibold">{t(on ? "on" : "off")}<span className={`flex h-9 w-16 items-center rounded-full p-1 ${on ? "justify-end bg-[#5e9c54]" : "bg-[#cdb797]"}`}><span className="size-7 rounded-full bg-white" /></span></span>
    </button>
  );
  return (
    <>
      <section className="card mb-5 divide-y-2 divide-line px-5">{toggle(t("sound"), sound, "sound")}{toggle(t("calmMotion"), calmMotion, "calmMotion", t("calmMotionHelp"))}</section>
      <section className="card mb-5 p-5"><h2 className="mb-3 text-xl">{t("chooseFriend")}</h2><div className="flex flex-wrap gap-3">{AVATARS.map((a) => <button key={a} type="button" aria-label={a} aria-pressed={a === avatar} disabled={busy} onClick={() => save({ avatar: a })} className={`rounded-full border-4 ${a === avatar ? "border-orange" : "border-transparent"}`}><Avatar name={a} className="size-18" /></button>)}</div></section>
    </>
  );
}
