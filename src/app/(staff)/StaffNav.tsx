"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/art/Icon";
export type NavItem = { href: string; icon: string; label: string; count?: number };
const Count = ({ n }: { n?: number }) => (n ? <span className="absolute -top-2 left-3.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#c92a2a] px-1 text-xs font-bold text-white">{n > 99 ? "99+" : n}</span> : null);
const isOn = (path: string, href: string) => path === href || (href !== "/teacher" && href !== "/school" && href !== "/admin" && path.startsWith(href));

export function SideNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return <ul className="grid gap-1">{items.map((i) => { const on = isOn(path, i.href); return <li key={i.href}><Link href={i.href} aria-current={on ? "page" : undefined} className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 font-semibold ${on ? "bg-marigold shadow-[0_3px_0_#d97f0c]" : "hover:bg-cream"}`}><span className="relative"><Icon name={i.icon} /><Count n={i.count} /></span>{i.label}</Link></li>; })}</ul>;
}
export function BottomNav({ items, more, label, children }: { items: NavItem[]; more: NavItem[]; label: string; children: React.ReactNode }) {
  const path = usePathname(), box = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (box.current) box.current.open = false; }, [path]);
  const cls = "relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold";
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={isOn(path, i.href) ? "page" : undefined} className={`${cls} ${isOn(path, i.href) ? "text-rust" : "text-muted"}`}><Icon name={i.icon} />{i.label}</Link>)}
      <details ref={box} className="group">
        <summary className={`${cls} cursor-pointer list-none text-muted`}><Icon name="more" />{label}</summary>
        <div className="absolute right-3 bottom-full mb-3 w-64 rounded-3xl border border-line bg-paper p-3 shadow-card"><SideNav items={more} /><div className="mt-2 border-t border-line pt-2">{children}</div></div>
      </details>
    </nav>
  );
}
