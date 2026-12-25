"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/art/Icon";
export function Nav({ items }: { items: { href: string; icon: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)] md:sticky md:top-4 md:h-fit md:w-28 md:shrink-0 md:rounded-card md:border-0 md:pb-0 md:shadow-card">
      <ul className="flex justify-around md:flex-col md:gap-2 md:p-3">
        {items.map((i) => {
          const on = path.startsWith(i.href);
          return <li key={i.href} className="flex-1"><Link href={i.href} aria-current={on ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-2 text-base font-semibold ${on ? "text-rust md:bg-cream" : "text-muted"}`}><Icon name={i.icon} className="size-7" />{i.label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
