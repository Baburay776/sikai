"use client";
import { useTransition } from "react";
import { setLangAction } from "@/app/actions";
import type { Lang } from "@/lib/lang";
export function LangToggle({ lang }: { lang: Lang }) {
  const [busy, start] = useTransition();
  return (
    <div role="group" aria-label="Language / भाषा" className="flex rounded-full bg-cream p-1">
      {(["ne", "en"] as const).map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} disabled={busy} onClick={() => lang !== l && start(() => setLangAction(l))} className={`min-h-10 rounded-full px-3 text-base font-semibold ${lang === l ? "bg-white shadow-sm" : "text-muted"}`}>{l === "ne" ? "नेपाली" : "English"}</button>
      ))}
    </div>
  );
}
