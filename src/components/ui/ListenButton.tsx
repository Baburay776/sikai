"use client";
import { useEffect, useState } from "react";
import { hush, speak } from "@/lib/audio";
import { translator, type Lang } from "@/lib/i18n";
import { Icon } from "@/components/art/Icon";

export function ListenButton({ text, lang, big = false }: { text: string; lang: Lang; big?: boolean }) {
  const [silent, setSilent] = useState(false);
  const t = translator(lang);
  useEffect(() => { setSilent(false); return hush; }, [text]);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setSilent(!speak(text))} aria-label={t("listen")} className={big ? "btn-soft" : "grid size-12 shrink-0 place-items-center rounded-full bg-sky text-ink active:translate-y-0.5"}>
        <Icon name="sound" />{big && t("listen")}
      </button>
      {silent && <span role="status" className="max-w-52 text-sm text-muted">{t("noVoice")}</span>}
    </span>
  );
}
