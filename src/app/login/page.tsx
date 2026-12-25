import Link from "next/link";
import { redirect } from "next/navigation";
import { Habre } from "@/components/art/Animals";
import { Icon } from "@/components/art/Icon";
import { Scene } from "@/components/art/Scene";
import { LangToggle } from "@/components/ui/LangToggle";
import { currentSession, getT } from "@/server/session";
import { StudentLogin } from "./StudentLogin";

export const metadata = { title: "Student" };
export default async function Page() {
  if ((await currentSession())?.student) redirect("/home");
  const { lang, t } = await getT();
  return (
    <main className="relative min-h-dvh px-4 py-4">
      <Scene className="fixed inset-x-0 bottom-0 h-[45dvh] w-full [mask-image:linear-gradient(transparent,black_35%)]" />
      <div className="relative mx-auto max-w-md">
        <div className="flex items-center justify-between"><Link href="/" aria-label={t("back")} className="grid size-12 place-items-center rounded-full bg-paper shadow-card"><Icon name="back" /></Link><LangToggle lang={lang} /></div>
        <Habre className="mx-auto mt-2 -mb-5 w-36" wave />
        <section className="card relative p-6"><h1 className="text-center text-3xl">{t("studentLogin")}</h1><p className="mt-1 mb-5 text-center text-lg text-muted">{t("studentLoginHelp")}</p><StudentLogin lang={lang} /></section>
      </div>
    </main>
  );
}
