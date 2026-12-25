import { LangToggle } from "@/components/ui/LangToggle";
import { LeaveButton } from "@/components/app/LeaveButton";
import { PhoneApp } from "@/components/app/PhoneApp";
import { getT, requireStudent } from "@/server/session";
import { SettingsForm } from "./SettingsForm";
export const metadata = { title: "Settings" };
export default async function Page() {
  const [s, { lang, t }] = await Promise.all([requireStudent(), getT()]);
  return (
    <>
      <h1 className="mb-4 text-3xl">{t("settings")}</h1>
      <section className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-5"><h2 className="text-xl">{t("language")}</h2><LangToggle lang={lang} /></section>
      <PhoneApp lang={lang} studentId={s.id} />
      <SettingsForm lang={lang} sound={s.sound} calmMotion={s.calmMotion} avatar={s.avatar} />
      <LeaveButton studentId={s.id} name={s.name} lang={lang} />
    </>
  );
}
