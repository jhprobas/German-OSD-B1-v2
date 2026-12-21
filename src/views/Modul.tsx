"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore, useHydrated, type Attempt } from "@/lib/store";
import type { SetLite } from "@/lib/path";
import { STRATEGY_TITLES, HOEREN_TITLES, SCHREIBEN_TITLES, SPRECHEN_TITLES } from "@/lib/path";
import { setLocked } from "@/lib/access";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/Shell";

export type Mod = "lesen" | "hoeren" | "schreiben" | "sprechen";
type Ex = { key: string; n: number; title: string; sub: string; href: string; aKey: string; badge?: string };

const INFO: Record<Mod, { name: string; sub: string; teile: string[]; strat: string; whole: { title: string; text: string; href: string } }> = {
  lesen: { name: "Lesen", sub: "Blog, Zeitungstexte, Anzeigen, Meinungen und Regeln · 65 Minuten in der Prüfung", teile: STRATEGY_TITLES, strat: "/lernpfad/strategie/",
    whole: { title: "Ganzes Lesen", text: "Alle 5 Teile hintereinander, 65 Minuten, wie in der Prüfung. Am Ende siehst du deine Punkte.", href: "/pruefungen/probe/" } },
  hoeren: { name: "Hören", sub: "Durchsagen, Vortrag, Gespräch und Radiodiskussion · 40 Minuten in der Prüfung", teile: HOEREN_TITLES, strat: "/lernpfad/hoeren-strategie/",
    whole: { title: "Ganzes Hören", text: "Alle 4 Teile hintereinander, 40 Minuten, mit Originalton im Modellsatz.", href: "/pruefungen/probe/" } },
  schreiben: { name: "Schreiben", sub: "Drei Texte: E-Mail an einen Freund, Meinung, formelle E-Mail · 60 Minuten", teile: SCHREIBEN_TITLES, strat: "/lernpfad/schreiben-strategie/",
    whole: { title: "Alle drei Texte", text: "Schreibe alle drei Texte in 60 Minuten. Die App prüft Form und Redemittel, nicht die Note.", href: "/pruefungen/probe/" } },
  sprechen: { name: "Sprechen", sub: "Gemeinsam planen, ein Thema präsentieren, reagieren und fragen · ca. 15 Minuten", teile: SPRECHEN_TITLES, strat: "/lernpfad/sprechen-strategie/",
    whole: { title: "Generalprobe Sprechen", text: "Alle drei Teile am Stück, am besten mit einem Lernpartner und der Uhr.", href: "/ueben/sprechen/probe/" } },
};

function exercises(mod: Mod, teil: number, sets: SetLite[], sp: { t1: string[]; t2: string[] }): Ex[] {
  if (mod === "sprechen") {
    if (teil === 1) return sp.t1.map((t, i) => ({ key: `p1-${i}`, n: i + 1, title: t, sub: "Gemeinsam etwas planen · 2 Personen", href: `/ueben/sprechen/1/${i + 1}/`, aKey: `P-1-${i + 1}` }));
    if (teil === 2) return sp.t2.map((t, i) => ({ key: `p2-${i}`, n: i + 1, title: t, sub: "Präsentation · ca. 3 Minuten", href: `/ueben/sprechen/2/${i + 1}/`, aKey: `P-2-${i + 1}` }));
    return [{ key: "p3", n: 1, title: "Reagieren und Fragen stellen", sub: "Nach der Präsentation deines Partners", href: "/ueben/sprechen/3/", aKey: "P-3-1" }];
  }
  return sets.map((s) => {
    const p = mod === "lesen" ? s.parts[teil - 1] : mod === "hoeren" ? s.hoeren[teil - 1] : s.schreiben[teil - 1];
    const pre = mod === "lesen" ? "L" : mod === "hoeren" ? "H" : "S";
    const sub = mod === "schreiben" ? `${(p as SetLite["schreiben"][number]).words} Wörter` : `${(p as SetLite["parts"][number]).items} Aufgaben`;
    return { key: `${s.id}`, n: s.id, title: s.name, sub: `${sub} · ${p?.title ?? ""}`, href: `/ueben/${mod}/${s.id}/${teil}/`, aKey: `${pre}-${s.id}-${teil}`, badge: s.official ? "Modellsatz" : setLocked(s.id) ? "Plus" : undefined };
  });
}

function Badge({ a, mod }: { a?: Attempt; mod: Mod }) {
  if (!a?.done) return <span className="text-[13px] text-mute">Neu</span>;
  if (mod === "schreiben" || mod === "sprechen") return <span className="rounded-full bg-ink px-2.5 py-0.5 text-[13px] font-semibold text-paper">geübt</span>;
  const ok = a.total && a.correct / a.total >= 0.6;
  return <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${ok ? "bg-ink text-paper" : "bg-mark text-ink"}`}>{a.correct}/{a.total}</span>;
}

export function Modul({ mod, sets, sp }: { mod: Mod; sets: SetLite[]; sp: { t1: string[]; t2: string[] } }) {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts);
  const info = INFO[mod]; const count = info.teile.length;
  const [tab, setTab] = useState(1);
  useEffect(() => { const m = /teil-(\d)/.exec(location.hash); if (m && Number(m[1]) <= count + 1) setTab(Number(m[1])); }, [count]); // eslint-disable-line react-hooks/set-state-in-effect
  const pick = (t: number) => { setTab(t); history.replaceState(null, "", `#teil-${t}`); };
  const whole = tab === count + 1;
  const list = whole ? [] : exercises(mod, tab, sets, sp);
  return (
    <>
      <Link href="/pruefungen/" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Prüfungen</Link>
      <PageHead title={info.name} sub={info.sub} />
      <div role="tablist" aria-label="Teile" className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {[...info.teile.map((_, i) => `Teil ${i + 1}`), info.whole.title].map((l, i) => (
          <button key={l} role="tab" aria-selected={tab === i + 1} onClick={() => pick(i + 1)} className={`min-h-11 flex-none rounded-full px-4 text-[15px] ${tab === i + 1 ? "bg-ink font-semibold text-paper" : "border border-line"}`}>{l}</button>
        ))}
      </div>
      {whole ? (
        <section className="flex flex-col gap-3 rounded-[20px] border-2 border-ink p-5 md:flex-row md:items-center md:p-7">
          <div className="flex-1"><h2 className="font-serif text-2xl font-semibold">{info.whole.title}</h2><p className="mt-1 text-ink-2">{info.whole.text}</p></div>
          <Link href={info.whole.href} className="flex min-h-12 items-center justify-center rounded-[14px] bg-ink px-6 font-semibold text-paper">Starten</Link>
        </section>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-2 rounded-2xl bg-mark px-4 py-3 text-ink md:flex-row md:items-center">
            <span className="flex-1"><b>Teil {tab} · {info.teile[tab - 1]}</b><span className="block text-[14px]">{list.length} {list.length === 1 ? "Übung" : "Übungen"} · jede ist jederzeit offen</span></span>
            <Link href={`${info.strat}${tab}/`} className="flex min-h-11 items-center font-semibold underline underline-offset-4">Strategie ansehen</Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((x) => (
              <li key={x.key}><Link href={x.href} className="flex h-full min-h-[150px] flex-col gap-2 rounded-[18px] border border-line p-4 hover:border-ink md:p-5">
                <div className="flex items-center gap-2"><span className="flex-1 font-serif text-[34px] leading-none font-semibold">{String(x.n).padStart(2, "0")}</span>{x.badge && <span className="text-[13px] text-mute">{x.badge}</span>}{h && <Badge a={attempts[x.aKey]} mod={mod} />}</div>
                <b className="text-[17px] leading-snug">{x.title}</b>
                <span className="text-[14px] text-ink-2">{x.sub}</span>
                <span className="mt-auto text-[15px] font-semibold underline underline-offset-4">{h && attempts[x.aKey]?.done ? "Nochmal" : "Starten"}</span>
              </Link></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
