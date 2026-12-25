"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/art/Icon";
import { TreeMark } from "@/components/art/Brand";
import { translator, type Lang } from "@/lib/i18n";
import { getPack, onOutbox } from "@/lib/outbox";
import { install, useInstall } from "./install";

/** `small` shows only when one tap will install it. */
export function PhoneApp({ lang, studentId, small = false }: { lang: Lang; studentId: string; small?: boolean }) {
  const t = translator(lang), state = useInstall(), [ready, setReady] = useState<"offlineGetting" | "offlineReady" | "offlineNo">("offlineGetting");
  useEffect(() => {
    const look = async () => {
      if (!("serviceWorker" in navigator) || !("caches" in window)) return setReady("offlineNo");
      if ((await getPack())?.student.id === studentId && (await caches.match("/offline"))) setReady("offlineReady");
    };
    const go = () => void look().catch(() => setReady("offlineNo"));
    go();
    const timer = setInterval(go, 2000), off = onOutbox(go);
    return () => { clearInterval(timer); off(); };
  }, [studentId]);
  if (state === null || (small && state !== "ready")) return null;
  return (
    <section className="card mb-5 flex flex-wrap items-center gap-4 p-5">
      <TreeMark className="size-14" />
      <div className="min-w-48 flex-1"><h2 className="text-xl">{t(state === "installed" ? "appInstalled" : "getApp")}</h2><p>{t(state === "ios" ? "getAppIos" : state === "menu" ? "getAppMenu" : "getAppHelp")}</p>{!small && <p role="status" className="mt-1 flex items-center gap-1 text-muted">{ready === "offlineReady" && <Icon name="check" className="size-5" />}{t(ready)}</p>}</div>
      {state === "ready" && <button type="button" className="btn-main" onClick={() => void install()}><Icon name="phone" />{t("getApp")}</button>}
    </section>
  );
}
