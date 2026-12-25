"use client";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { cardLoginAction, studentLoginAction } from "@/app/actions";
import { Icon } from "@/components/art/Icon";
import { translator, type Lang } from "@/lib/i18n";
import { cardToken } from "@/lib/card";
import { markSignedOut } from "@/lib/outbox";

export function StudentLogin({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const [scan, setScan] = useState(false), [own, setOwn] = useState(false);
  useEffect(() => { void markSignedOut(false).catch(() => {}); }, []); // this page only shows once the server has signed out too
  const [state, action, busy] = useActionState(studentLoginAction, {});
  if (scan) return <Scanner lang={lang} own={own} onClose={() => setScan(false)} />;
  return (
    <>
      <button type="button" className="btn-main min-h-16 w-full text-xl" onClick={() => setScan(true)}><Icon name="scan" className="size-8" />{t("scanCard")}</button>
      <label className="mt-4 flex min-h-11 items-center gap-3 text-lg"><input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} className="size-6 shrink-0" />{t("ownPhone")}</label>
      <form action={action} className="mt-3 grid gap-4 border-t-2 border-line pt-5">
        {own && <input type="hidden" name="own" value="on" />}
        <label className="grid gap-1 text-lg font-semibold">{t("schoolCode")}<input name="school" required maxLength={40} autoCapitalize="characters" autoComplete="off" spellCheck={false} className="field uppercase" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-lg font-semibold">{t("studentId")}<input name="code" required maxLength={40} inputMode="numeric" autoComplete="off" className="field" /></label>
          <label className="grid gap-1 text-lg font-semibold">{t("pin")}<input name="pin" type="password" required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" className="field tracking-[0.4em]" /></label>
        </div>
        {state.error && <p key={state.tries} role="alert" className="animate-pop rounded-2xl bg-cream p-3 text-lg">{t(state.error === "locked" ? "loginLocked" : "loginWrong")}</p>}
        <button className="btn-soft min-h-14 text-xl" disabled={busy}>{t("letsGo")}</button>
      </form>
    </>
  );
}

function Scanner({ lang, own, onClose }: { lang: Lang; own: boolean; onClose: () => void }) {
  const t = translator(lang), video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState<"scanHelp" | "noCamera" | "notOurCard" | "openingCard" | "cardWrong" | "loginLocked">("scanHelp");
  const found = useCallback(async (token: string) => {
    setMessage("openingCard");
    const r = await cardLoginAction(token, own);
    if (r?.error) setMessage(r.error === "locked" ? "loginLocked" : "cardWrong");
  }, [own]);
  useEffect(() => {
    let stream: MediaStream | undefined, timer: ReturnType<typeof setTimeout>, stopped = false, last = "";
    (async () => {
      try {
        if (!navigator.mediaDevices) throw new Error("no camera");
        const [{ default: jsQR }, s] = await Promise.all([import("jsqr"), navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })]);
        stream = s;
        if (stopped) return s.getTracks().forEach((x) => x.stop());
        const v = video.current!;
        v.srcObject = s;
        await v.play();
        const canvas = document.createElement("canvas"), g = canvas.getContext("2d", { willReadFrequently: true })!;
        const look = () => {
          if (stopped) return;
          const scale = Math.min(1, 480 / (v.videoWidth || 480));
          canvas.width = v.videoWidth * scale; canvas.height = v.videoHeight * scale;
          if (canvas.width) {
            g.drawImage(v, 0, 0, canvas.width, canvas.height);
            const code = jsQR(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
            if (code?.data && code.data !== last) {
              last = code.data;
              const token = cardToken(code.data);
              if (token) void found(token); else setMessage("notOurCard");
            }
          }
          timer = setTimeout(look, 200); // gentle on low-end phones
        };
        look();
      } catch { if (!stopped) setMessage("noCamera"); }
    })();
    return () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach((x) => x.stop()); };
  }, [found]);
  return (
    <div className="grid gap-4">
      {message !== "noCamera" && <video ref={video} muted playsInline className="aspect-square w-full rounded-3xl bg-ink object-cover" />}
      <p role="status" className="text-center text-xl">{t(message)}</p>
      <button type="button" className="btn-soft" onClick={onClose}>{t("typeInstead")}</button>
    </div>
  );
}
