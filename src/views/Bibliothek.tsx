"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated, useNow } from "@/lib/store";
import { loadLookup, lookupReady } from "@/lib/lookup";
import { speak } from "@/lib/speech";
import type { Level, Word } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/Shell";
import { Bar, Primary, Secondary } from "@/components/ui";
import { De } from "@/components/Words";

const NAMES: Record<Level, string> = { A1: "Grundstufe 1", A2: "Grundstufe 2", B1: "Mittelstufe" };
const known = (srs: Record<string, { box: number }>, ks: string[]) => ks.filter((k) => (srs[k]?.box ?? 0) >= 2).length;

export function Bibliothek({ lessons }: { lessons: Record<Level, string[][]> }) {
  const h = useHydrated(); const srs = useStore((s) => s.srs);
  const [q, setQ] = useState(""); const [ready, setReady] = useState(false);
  useEffect(() => { if (q.length >= 2 && !ready) loadLookup().then(() => setReady(true)); }, [q, ready]);
  const results = useMemo(() => {
    const d = lookupReady(); const s = q.trim().toLowerCase();
    if (!d || s.length < 2) return [];
    const hits = Object.entries(d.words).filter(([k, e]) => d.lessonOf[k] && (k.includes(s) || e[2].some((m) => m.toLowerCase().includes(s))));
    hits.sort((a, b) => Number(b[0] === s) - Number(a[0] === s) || Number(b[0].startsWith(s)) - Number(a[0].startsWith(s)) || a[0].length - b[0].length);
    return hits.slice(0, 30).map(([k, e]) => ({ k, e, at: d.lessonOf[k] }));
  }, [q, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = (() => { for (const lv of ["A1", "A2", "B1"] as Level[]) { const i = lessons[lv].findIndex((ks) => ks.some((k) => !srs[k])); if (i >= 0) return { lv, n: i + 1 }; } return null; })();
  const now = useNow(); const due = Object.values(srs).filter((x) => x.due <= now).length;
  return (
    <>
      <PageHead title="Bibliothek" />
      <label className="mb-5 flex min-h-[50px] items-center gap-2.5 rounded-[14px] bg-fog px-3.5 text-mute">
        <Icon name="search" size={18} /><span className="sr-only">Wort suchen</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Wort suchen, Deutsch oder Englisch" className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-mute" />
      </label>
      {q.trim().length >= 2 ? (
        <section aria-live="polite">
          <h2 className="mb-2 text-sm text-mute">{!ready ? "Suche …" : `${results.length}${results.length === 30 ? "+" : ""} Treffer`}</h2>
          <ul className="divide-y divide-line border-y border-line">
            {results.map(({ k, e, at }) => { const [lv, n] = at.split("-"); return (
              <li key={k}><Link href={`/bibliothek/${lv}/${n}/#w-${encodeURIComponent(k)}`} className="flex items-center gap-3 py-3 hover:bg-fog">
                <span className="min-w-0 flex-1"><span className="block text-[17px]">{e[1] && <span className="text-mute">{e[1]} </span>}<b className="font-semibold">{e[0]}</b></span><span className="block truncate text-sm text-ink-2">{e[2].join(" · ")}</span></span>
                <span className="text-xs text-mute">{lv} · L{n}</span>
              </Link></li>); })}
          </ul>
        </section>
      ) : (
        <>
          <div className="mb-2 flex items-baseline justify-between"><h2 className="text-[17px] font-semibold">Wortschatz</h2><span className="text-[13px] text-mute">5.544 Wörter in 186 Lektionen</span></div>
          <div className="grid grid-cols-3 gap-2.5 md:gap-4">
            {(["A1", "A2", "B1"] as Level[]).map((lv) => { const ks = lessons[lv].flat(); const k = h ? known(srs, ks) : 0; return (
              <Link key={lv} href={`/bibliothek/${lv}/`} className={`flex flex-col gap-1.5 rounded-2xl border p-3 md:p-5 ${next?.lv === lv ? "border-ink bg-mark" : "border-line"}`}>
                <span className="font-serif text-2xl font-semibold md:text-[32px]">{lv}</span><span className="text-xs text-ink-2 md:text-sm">{lessons[lv].length} Lektionen<span className="hidden md:inline"> · {NAMES[lv]}</span></span>
                <Bar value={(k / ks.length) * 100} h={5} label={`${k} von ${ks.length} sicher`} />
              </Link>); })}
          </div>
          {h && next && <Link href={`/bibliothek/${next.lv}/${next.n}/`} className="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3.5 hover:bg-fog"><span className="flex-1"><span className="block text-[13px] text-mute">Weiter mit</span><span className="block font-semibold">{next.lv} · Lektion {next.n}</span></span><Icon name="chev" size={18} /></Link>}
          <ul className="mt-5 border-b border-line">
            {[["Aa", "Karteikarten", h ? (due ? `${due} fällig · ca. ${Math.max(1, Math.round(due / 6))} Min.` : "Nichts fällig") : "…", "/karten/faellig/"], ["Vb", "Konjugation", "68 Verben im Präsens mit Regeln und Quiz", "/bibliothek/konjugation/"], ["„“", "Redemittel", "Sätze für Sprechen und Schreiben · in 1.2.1", null], ["≈", "Wendungen", "743 feste Ausdrücke · in 1.2.1", null]].map(([k, a, b, href]) => (
              <li key={a as string}>{href ? <Link href={href as string} className="flex items-center gap-3.5 border-t border-line py-3 hover:bg-fog"><span className="flex size-10 items-center justify-center rounded-xl bg-fog font-serif font-semibold">{k}</span><span className="flex-1"><span className="block font-semibold">{a}</span><span className="block text-[13px] text-mute">{b}</span></span><Icon name="chev" size={18} /></Link>
                : <div className="flex items-center gap-3.5 border-t border-line py-3 text-mute"><span className="flex size-10 items-center justify-center rounded-xl bg-fog font-serif font-semibold">{k}</span><span className="flex-1"><span className="block font-semibold">{a}</span><span className="block text-[13px]">{b}</span></span></div>}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export function LevelView({ lv, lessons, preview }: { lv: Level; lessons: string[][]; preview: string[][] }) {
  const h = useHydrated(); const srs = useStore((s) => s.srs);
  const next = h ? lessons.findIndex((ks) => ks.some((k) => !srs[k])) : -1;
  return (
    <>
      <Link href="/bibliothek/" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Bibliothek</Link>
      <PageHead title={`Wortschatz ${lv}`} sub={`${NAMES[lv]} · ${lessons.length} Lektionen à 30 Wörter`} />
      <ol className="grid gap-3 md:grid-cols-3">
        {lessons.map((ks, i) => { const k = h ? known(srs, ks) : 0; return (
          <li key={i}><Link href={`/bibliothek/${lv}/${i + 1}/`} className={`flex h-full flex-col gap-2 rounded-2xl border p-4 hover:border-ink ${i === next ? "border-ink" : "border-line"}`}>
            <span className="flex items-center justify-between"><b>Lektion {i + 1}</b>{i === next && <span className="rounded-full bg-mark px-2 py-0.5 text-[11px] font-semibold">weiter</span>}</span>
            <span className="line-clamp-2 text-[13px] text-ink-2">{preview[i].join(", ")} …</span>
            <span className="mt-auto"><Bar value={(k / ks.length) * 100} h={5} label={`${k} von ${ks.length} sicher`} /></span>
            <span className="text-xs text-mute">{k} von {ks.length} sicher</span>
          </Link></li>); })}
      </ol>
    </>
  );
}

type W = Word & { key: string };
export function LessonView({ lv, n, total, words }: { lv: Level; n: number; total: number; words: W[] }) {
  const settings = useStore((s) => s.settings); const srs = useStore((s) => s.srs); const h = useHydrated();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const k = decodeURIComponent(location.hash.replace("#w-", ""));
    if (!k || !words.some((w) => w.key === k)) return;
    const t = setTimeout(() => { setOpen(k); document.getElementById(`w-${k}`)?.scrollIntoView({ block: "center" }); }, 30);
    return () => clearTimeout(t);
  }, [words]);
  const k = h ? known(srs, words.map((w) => w.key)) : 0;
  return (
    <>
      <Link href={`/bibliothek/${lv}/`} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />{lv} · alle Lektionen</Link>
      <PageHead title={`${lv} · Lektion ${n}`} sub={`${words.length} Wörter · ${k} sicher`} />
      <div className="mb-4 flex flex-wrap gap-2.5"><Primary href={`/karten/${lv}/${n}/`}>{k === words.length ? "Wiederholen" : "Lektion üben"}</Primary></div>
      <p className="mb-2 text-[13px] text-mute">Wort antippen für Bedeutungen, Synonyme und Übungssätze.</p>
      <ul className="max-w-[760px] border-t border-line">
        {words.map((w) => { const isOpen = open === w.key; return (
          <li key={w.key} id={`w-${w.key}`} className="border-b border-line">
            <div className="flex items-center gap-2">
              <button aria-expanded={isOpen} aria-controls={`wb-${w.key}`} onClick={() => setOpen(isOpen ? null : w.key)} className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 py-3 text-left">
                <span className="min-w-0 flex-1"><span className="block text-[18px]">{w.art && <span className="text-mute">{w.art} </span>}<b className="font-semibold">{w.base}</b></span>{!isOpen && <span className="block truncate text-sm text-ink-2">{w.means.join(" · ")}</span>}</span>
                {h && (srs[w.key]?.box ?? 0) >= 2 && <Icon name="check" size={16} className="text-ok" />}
                <Icon name="down" size={18} className={`flex-none text-mute transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <button aria-label={`${w.base} anhören`} onClick={() => speak((w.art ? w.art + " " : "") + w.base, settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line hover:bg-fog"><Icon name="speaker" size={18} /></button>
            </div>
            {isOpen && (
              <div id={`wb-${w.key}`} className="mb-3 rounded-xl bg-fog px-3.5 py-2">
                <ol>{w.means.map((m, i) => <li key={i} className="flex gap-3 py-1.5 text-[17px]"><span className="w-4 font-serif text-mute">{i + 1}</span><span lang="en">{m}</span></li>)}</ol>
                {w.syn.length > 0 && <div className="mt-2"><div className="text-xs text-mute">Synonyme</div><div className="mt-1.5 flex flex-wrap gap-1.5">{w.syn.map(([de, en]) => <span key={de} className="rounded-full border border-line bg-card px-3 py-1 text-sm"><De text={de} />{en && settings.showEn && <span className="text-mute"> · {en}</span>}</span>)}</div></div>}
                {w.sents.length > 0 && <div className="mt-3"><div className="text-xs text-mute">Übungssätze</div>
                  <ul>{w.sents.map(([de, en]) => <li key={de} className="flex items-center gap-2 border-b border-line py-2 last:border-0"><div className="flex-1"><De as="p" text={de} className="text-[16px]" />{settings.showEn && <p className="text-sm text-mute" lang="en">{en}</p>}</div><button aria-label="Satz anhören" onClick={() => speak(de, settings)} className="flex size-10 flex-none items-center justify-center rounded-full border border-line bg-card"><Icon name="speaker" size={16} /></button></li>)}</ul></div>}
                <div className="mt-2 flex gap-2 pb-1"><Secondary onClick={() => speak((w.art ? w.art + " " : "") + w.base, { ...settings, rate: 0.7 })} className="min-h-10 text-sm">Langsam</Secondary></div>
              </div>
            )}
          </li>); })}
      </ul>
      <div className="mt-5 flex max-w-[760px] justify-between">
        {n > 1 ? <Secondary href={`/bibliothek/${lv}/${n - 1}/`}>← Lektion {n - 1}</Secondary> : <span />}
        {n < total && <Secondary href={`/bibliothek/${lv}/${n + 1}/`}>Lektion {n + 1} →</Secondary>}
      </div>
    </>
  );
}
