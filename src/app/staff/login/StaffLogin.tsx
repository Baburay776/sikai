"use client";
import { useActionState } from "react";
import { staffLoginAction } from "@/app/actions";
import { translator, type Lang } from "@/lib/i18n";
export function StaffLogin({ lang }: { lang: Lang }) {
  const t = translator(lang), [state, action, busy] = useActionState(staffLoginAction, {});
  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 font-semibold">{t("email")}<input name="email" type="email" required autoComplete="username" className="field" /></label>
      <label className="grid gap-1 font-semibold">{t("password")}<input name="password" type="password" required autoComplete="current-password" className="field" /></label>
      {state.error && <p key={state.tries} role="alert" className="rounded-2xl bg-cream p-3">{t(state.error === "locked" ? "staffLocked" : "staffWrong")}</p>}
      <button className="btn-main" disabled={busy}>{t("signIn")}</button>
    </form>
  );
}
