import Link from "next/link";
import { Avatar } from "@/components/art/Animals";
import { Pagoda } from "@/components/art/Brand";
import { Icon } from "@/components/art/Icon";
import { LangToggle } from "@/components/ui/LangToggle";
import { Logo } from "@/components/ui/Logo";
import { SignOut } from "@/components/ui/SignOut";
import { pick } from "@/lib/i18n";
import { myQueue } from "@/server/queue";
import { getT, requireStaff, staffHome } from "@/server/session";
import { BottomNav, SideNav, type NavItem } from "./StaffNav";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const [staff, { lang, t }] = await Promise.all([requireStaff("TEACHER", "SCHOOL_ADMIN", "SUPER_ADMIN"), getT()]);
  const home = staffHome(staff.role), platform = staff.role === "SUPER_ADMIN";
  const waiting = platform ? 0 : (await myQueue()).length;
  const main: NavItem[] = platform ? [{ href: home, icon: "home", label: t("schools") }] : [
    { href: home, icon: "home", label: t(staff.role === "TEACHER" ? "dashboard" : "schoolOverview") },
    { href: "/teacher/classes", icon: "classes", label: t(staff.role === "TEACHER" ? "myClasses" : "classes") },
    { href: "/teacher/students", icon: "students", label: t("students") },
    { href: "/teacher/activities", icon: "subjects", label: t("activities") },
    { href: "/teacher/attention", icon: "bell", label: t("attention"), count: waiting },
    { href: "/teacher/marks", icon: "marks", label: t("marks") },
    { href: "/teacher/reports", icon: "reports", label: t("reports") },
    { href: "/help", icon: "help", label: t("help") },
  ];
  const by = (href: string) => main.find((i) => i.href === href)!;
  const school = staff.school && <div className="relative text-center"><p className="font-display text-lg font-bold leading-tight">{pick(staff.school, lang)}</p><p className="text-sm text-muted">{lang === "ne" ? staff.school.taglineNe : staff.school.taglineEn}</p></div>;
  return (
    <div className="min-h-dvh bg-ivory lg:grid lg:grid-cols-[15rem_1fr] print:block print:bg-white">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-paper lg:flex">
        <Link href={home} className="mx-auto mt-4 mb-2"><Logo stacked tagline={t("tagline")} /></Link>
        <nav className="px-3"><SideNav items={main} /></nav>
        <div className="relative mt-auto px-4 pt-4 pb-14">{school}<Pagoda className="absolute inset-x-0 bottom-0 h-28 w-full" /><div className="relative mt-2 flex justify-center"><SignOut label={t("signOut")} className="min-h-11 rounded-full bg-white px-6 font-semibold shadow-card" /></div></div>
      </aside>
      <div className="min-w-0">
        <header className="no-print border-b border-line bg-paper">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2 lg:px-6">
            <Link href={home} className="mr-auto lg:hidden"><Logo /></Link>
            {!platform && <form action="/teacher/students" role="search" className="order-last flex w-full lg:order-none lg:mr-auto lg:w-80"><label className="flex min-h-11 w-full items-center gap-2 rounded-full border border-line bg-ivory px-4 focus-within:border-orange"><Icon name="search" className="size-5 text-muted" /><input name="q" type="search" aria-label={t("searchStudents")} placeholder={t("searchStudents")} className="w-full bg-transparent outline-none" /></label></form>}
            {platform && <span className="mr-auto hidden lg:block" />}
            <LangToggle lang={lang} />
            {!platform && <Link href="/teacher/attention" aria-label={`${t("attention")}: ${waiting}`} className="relative grid size-11 place-items-center rounded-full hover:bg-cream"><Icon name="bell" />{waiting > 0 && <span className="absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#c92a2a] px-1 text-xs font-bold text-white">{waiting > 99 ? "99+" : waiting}</span>}</Link>}
            <span className="hidden items-center gap-2 sm:flex"><Avatar name="panda" className="size-10" /><span className="font-semibold">{staff.name}</span></span>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 pt-5 pb-28 lg:px-6 lg:pb-8 print:p-0">{children}</main>
      </div>
      {platform ? <div className="no-print fixed right-3 bottom-3 lg:hidden"><SignOut label={t("signOut")} /></div>
        : <BottomNav label={t("more")} items={[{ ...main[0]!, label: t("home") }, by("/teacher/students"), by("/teacher/reports")]} more={["/teacher/classes", "/teacher/activities", "/teacher/attention", "/teacher/marks", "/help"].map(by)}><SignOut label={t("signOut")} className="min-h-11 w-full rounded-2xl px-4 text-left font-semibold" /></BottomNav>}
    </div>
  );
}
