import Link from "next/link";
import { LangToggle } from "@/components/ui/LangToggle";
import { Logo } from "@/components/ui/Logo";
import { SignOut } from "@/components/ui/SignOut";
import { pick } from "@/lib/i18n";
import { getT, requireStaff, staffHome } from "@/server/session";
export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const [staff, { lang, t }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN", "SUPER_ADMIN"), getT()]);
  return (
    <div className="min-h-dvh bg-[#fdfaf3]">
      <header className="no-print border-b border-line bg-paper"><div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link href={staffHome(staff.role)}><Logo /></Link>
        <p className="mr-auto leading-tight"><span className="block font-semibold">{staff.name}</span><span className="text-sm text-muted">{staff.school && pick(staff.school, lang)}</span></p>
        <LangToggle lang={lang} /><SignOut label={t("signOut")} className="min-h-11 font-semibold text-rust underline" />
      </div></header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
