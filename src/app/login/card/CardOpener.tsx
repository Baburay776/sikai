"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cardLoginAction } from "@/app/actions";
import { translator, type Lang } from "@/lib/i18n";

/** Opened when a phone's own camera app scans a login card. */
export function CardOpener({ lang }: { lang: Lang }) {
  const t = translator(lang), once = useRef(false);
  const [error, setError] = useState<"wrong" | "locked" | null>(null);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    const token = location.hash.slice(1);
    history.replaceState(null, "", location.pathname); // keep the secret out of this device's history
    void cardLoginAction(token).then((r) => { if (r?.error) setError(r.error); });
  }, []);
  if (!error) return <p role="status" className="text-2xl">{t("openingCard")}</p>;
  return <><p role="alert" className="mb-5 text-2xl">{t(error === "locked" ? "loginLocked" : "cardWrong")}</p><Link href="/login" className="btn-main">{t("typeInstead")}</Link></>;
}
