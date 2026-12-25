import Link from "next/link";
import { redirect } from "next/navigation";
import { Habre } from "@/components/art/Animals";
import { Scene } from "@/components/art/Scene";
import { LangToggle } from "@/components/ui/LangToggle";
import { Logo } from "@/components/ui/Logo";
import { currentSession, getT, staffHome } from "@/server/session";

export default async function Landing() {
  const s = await currentSession();
  if (s) redirect(s.staff ? staffHome(s.staff.role) : "/home");
  const { lang, t } = await getT();
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <Scene className="absolute inset-x-0 bottom-0 h-[52dvh] w-full [mask-image:linear-gradient(transparent,black_30%)]" />
      <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between p-4"><Logo /><LangToggle lang={lang} /></header>
      <div className="relative mx-auto grid w-full max-w-5xl flex-1 content-start items-end gap-6 px-4 pt-6 md:grid-cols-[1.3fr_1fr] md:content-center md:pt-0">
        <div className="animate-rise">
          <h1 className="text-5xl font-extrabold leading-[1.1] sm:text-6xl">{t("landingTitle")}</h1>
          <p className="mt-4 max-w-xl text-xl leading-relaxed">{t("landingBody")}</p>
          <div className="mt-7 flex flex-col items-start gap-4">
            <Link href="/login" className="btn-main min-h-16 px-9 text-2xl">{t("iAmStudent")}</Link>
            <Link href="/staff/login" className="inline-flex min-h-12 items-center rounded-full bg-white/85 px-5 text-lg font-semibold">{t("iAmStaff")}</Link>
          </div>
        </div>
        <Habre className="mx-auto w-52 sm:w-72" wave />
      </div>
    </main>
  );
}
