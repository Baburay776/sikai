import Link from "next/link";
import { redirect } from "next/navigation";
import { LangToggle } from "@/components/ui/LangToggle";
import { Logo } from "@/components/ui/Logo";
import { currentSession, getT, staffHome } from "@/server/session";
import { StaffLogin } from "./StaffLogin";
export const metadata = { title: "Staff" };
export default async function Page() {
  const s = await currentSession();
  if (s?.staff) redirect(staffHome(s.staff.role));
  const { lang, t } = await getT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-4">
      <div className="flex items-center justify-between"><Link href="/"><Logo /></Link><LangToggle lang={lang} /></div>
      <section className="card p-6"><h1 className="mb-5 text-3xl">{t("staffLogin")}</h1><StaffLogin lang={lang} /></section>
    </main>
  );
}
