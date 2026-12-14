"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { useStore, useHydrated } from "@/lib/store";
import { daysUntil } from "@/lib/dates";

const NAV = [
  { href: "/", key: "heute", label: "Heute" },
  { href: "/lernpfad/", key: "pfad", label: "Lernpfad" },
  { href: "/pruefungen/", key: "pruef", label: "Prüfungen" },
  { href: "/bibliothek/", key: "bib", label: "Bibliothek" },
];
const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function Countdown() {
  const exam = useStore((s) => s.profile.examDate); const h = useHydrated();
  return (
    <span className="inline-flex min-h-8 flex-none items-center gap-1.5 whitespace-nowrap rounded-full bg-mark px-3 text-[13px] font-semibold text-ink">
      <Icon name="clock" size={15} />{h ? daysUntil(exam) : "–"} Tage
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const name = useStore((s) => s.profile.name);
  return (
    <div className="min-h-dvh md:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">Zum Inhalt</a>
      <aside className="sticky top-0 hidden h-dvh w-60 flex-none flex-col gap-1 border-r border-line px-4 py-6 md:flex">
        <Link href="/" className="px-3 pb-6 font-serif text-2xl font-semibold">B1 Praxis</Link>
        <nav aria-label="Hauptmenü" className="flex flex-col gap-1">
          {NAV.map((n) => (
            <Link key={n.key} href={n.href} aria-current={active(path, n.href) ? "page" : undefined}
              className={`flex h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] ${active(path, n.href) ? "bg-fog font-semibold text-ink" : "text-ink-2 hover:bg-fog"}`}>
              <Icon name={n.key} />{n.label}
            </Link>
          ))}
        </nav>
        <Link href="/profil/" aria-current={path.startsWith("/profil") ? "page" : undefined}
          className={`mt-auto flex items-center gap-2.5 border-t border-line px-3 pt-3 pb-1 text-sm font-medium ${path.startsWith("/profil") ? "text-ink" : "text-ink-2"}`}>
          <span className="flex size-8 items-center justify-center rounded-full bg-fog"><Icon name="user" size={16} /></span>{name || "Profil"} · Profil
        </Link>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 pt-4 pb-28 md:px-14 md:pt-9 md:pb-16">
        <div className="mx-auto w-full max-w-[1040px]">{children}</div>
      </main>
      <nav aria-label="Hauptmenü" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-paper px-2 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden">
        {NAV.map((n) => (
          <Link key={n.key} href={n.href} aria-current={active(path, n.href) ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] ${active(path, n.href) ? "font-semibold text-ink" : "font-medium text-mute"}`}>
            <Icon name={n.key} size={22} />{n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Phone page header: title left, countdown and profile right. On desktop the sidebar carries profile. */
export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <header className="mb-5">
      <div className="flex items-center gap-2.5">
        <h1 className="min-w-0 font-serif text-[34px] leading-[1.05] font-semibold md:text-[46px]">{title}</h1>
        <div className="ml-auto flex items-center gap-2">
          {right ?? <Countdown />}
          <Link href="/profil/" aria-label="Profil" className="flex size-10 items-center justify-center rounded-full bg-fog md:hidden"><Icon name="user" size={18} /></Link>
        </div>
      </div>
      {sub && <p className="mt-2 max-w-[640px] text-[15px] text-ink-2">{sub}</p>}
    </header>
  );
}
