"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { collect, loadItems, show, type Items, type Miss } from "@/lib/fehler";
import { PageHead } from "@/components/Shell";
import { En } from "@/components/En";
import { Card, FocusBar, Primary, Secondary, Skeleton } from "@/components/ui";

const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
function useMisses() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts); const fixed = useStore((s) => s.fixed); const kmiss = useStore((s) => s.kmiss);
  const [items, setItems] = useState<Items | null>(null);
  useEffect(() => { loadItems().then(setItems); }, []);
  const misses = useMemo(() => (items && h ? collect(items, attempts, fixed, kmiss) : null), [items, h, attempts, fixed, kmiss]);
  return { misses, items, fixedCount: Object.keys(fixed).length };
}
const ansText = (items: Items, m: Miss, code: string) => { if (m.mod === "Konjugation") return code; const [, map, list] = items[m.part]; const it = list.find((x) => x[0] === m.n); return show(map, it?.[4], code); };

export function Fehlerheft() {
  const { misses, items, fixedCount } = useMisses();
  const [all, setAll] = useState(false);
  return (
    <>
      <PageHead title="Fehlerheft" sub="Alles, was du in Lesen, Hören und Konjugation falsch hattest. Richtig beantwortet = weg." />
      {!misses || !items ? <Skeleton h={260} /> : misses.length === 0 ? (
        <Card className="flex flex-col gap-2"><h2 className="text-lg font-semibold">{fixedCount ? "Alles korrigiert." : "Noch keine Fehler."}</h2><p className="text-[15px] text-ink-2">{fixedCount ? `Du hast ${fixedCount} Fehler wieder richtig gelöst.` : "Sobald du einen Prüfungsteil in Lesen oder Hören beendest, erscheinen falsche Antworten hier."}</p><En>{fixedCount ? "All mistakes fixed." : "Wrong answers from finished Lesen and Hören parts show up here."}</En><Secondary href="/pruefungen/" className="mt-2">Zu den Prüfungen</Secondary></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-[1fr_320px]">
          <ul className="order-2 divide-y divide-line border-y border-line md:order-1">
            {(all ? misses : misses.slice(0, 15)).map((m) => (
              <li key={m.key} className="py-3">
                <div className="text-[13px] text-mute">{m.mod} · {m.title}</div>
                <p className="mt-0.5 text-[15px] leading-snug">{m.q}</p>
                <p className="mt-1 text-[14px]"><span className="text-bad">{m.given ? ansText(items, m, m.given) : m.mod === "Konjugation" ? "falsch" : "keine Antwort"}</span><span className="text-mute"> → </span><b className="rounded bg-mark px-1">{ansText(items, m, m.code)}</b></p>
                {m.ev && <p className="mt-1 text-[13px] text-ink-2">{m.ev}</p>}
                <Link href={m.href} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold underline">{m.mod === "Konjugation" ? "Regeln öffnen" : m.mod === "Lesen" ? "Text öffnen" : "Teil öffnen"}</Link>
              </li>
            ))}
            {!all && misses.length > 15 && <li className="py-2"><button onClick={() => setAll(true)} className="min-h-11 text-sm font-semibold underline">Alle {misses.length} zeigen</button></li>}
          </ul>
          <aside className="order-1 flex flex-col gap-3 md:order-2">
            <Card className="flex flex-col gap-2">
              <div className="font-serif text-5xl leading-none font-semibold">{misses.length}</div>
              <div className="text-[15px] text-ink-2">offene Fehler · {misses.filter((m) => m.mod === "Lesen").length} Lesen, {misses.filter((m) => m.mod === "Hören").length} Hören, {misses.filter((m) => m.mod === "Konjugation").length} Konjugation{fixedCount ? ` · ${fixedCount} korrigiert` : ""}</div>
              <Primary href="/fehlerheft/ueben/" className="mt-1">{Math.min(8, misses.length)} Fehler üben</Primary>
              <En>Practise {Math.min(8, misses.length)} mistakes (about 5 minutes)</En>
            </Card>
          </aside>
        </div>
      )}
    </>
  );
}

export function FehlerUeben() {
  const { misses, items } = useMisses();
  if (!misses || !items) return <><FocusBar close="/fehlerheft/" title="Fehler üben" /><main className="mx-auto w-full max-w-[640px] flex-1 px-5 py-8"><Skeleton h={300} /></main></>;
  return <Session misses={misses} items={items} />;
}

function Session({ misses, items }: { misses: Miss[]; items: Items }) {
  const fix = useStore((s) => s.fix);
  const [q] = useState<Miss[]>(() => shuffle(misses).slice(0, 8)); const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null); const [right, setRight] = useState(0); const [done, setDone] = useState(false);
  const back = "/fehlerheft/";
  if (!q.length) return <><FocusBar close={back} title="Fehler üben" /><main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8"><h1 className="font-serif text-[32px] font-semibold">Nichts zu üben.</h1><p className="text-ink-2">Dein Fehlerheft ist leer.</p><Secondary href="/">Zu Heute</Secondary></main></>;
  if (done) return (
    <>
      <FocusBar close={back} title="Fehler üben" sub="Ergebnis" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <div className="text-sm text-mute">Dein Ergebnis</div>
        <h1 className="font-serif text-[44px] leading-none font-semibold">{right} von {q.length}</h1>
        <p className="text-[16px]">{right === q.length ? "Alle korrigiert. Diese Fehler sind aus dem Heft." : `${right} Fehler sind aus dem Heft. Die anderen kommen wieder.`}</p>
        <div className="mt-auto flex flex-col gap-2.5 pt-3"><Primary href={back}>Zum Fehlerheft</Primary><Secondary href="/">Zu Heute</Secondary></div>
      </main>
    </>
  );
  const m = q[k]; const answered = pick !== null;
  const choose = (c: string) => { if (answered) return; setPick(c); if (c === m.code) { setRight((r) => r + 1); fix(m.key); } };
  const next = () => { if (k + 1 >= q.length) setDone(true); else { setK(k + 1); setPick(null); } };
  return (
    <>
      <FocusBar close={back} title="Fehler üben" sub={`Frage ${k + 1} von ${q.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div><div className="text-sm text-mute">{m.mod} · {m.title}</div><p className="mt-2 text-[19px] leading-snug font-semibold">{m.q}</p></div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5">
          {m.opts.map(([c, t]) => {
            const state = !answered ? "" : c === m.code ? "border-ok bg-ok/10" : c === pick ? "border-bad bg-bad/10" : "opacity-60";
            return <button key={c} role="radio" aria-checked={pick === c} onClick={() => choose(c)} className={`flex min-h-14 items-center rounded-2xl border-[1.5px] px-4 py-2 text-left text-[16px] leading-snug ${state || "border-line hover:bg-fog"}`}>{t}</button>;
          })}
        </div>
        {answered && <div className="rounded-2xl bg-fog p-4 text-[15px]"><b>{pick === m.code ? "Richtig." : "Noch nicht."}</b>{m.ev ? ` ${m.ev}` : ""}{pick !== m.code && <> Gesucht war: <b>{ansText(items, m, m.code)}</b>.</>} <Link href={m.href} className="font-semibold underline">{m.mod === "Lesen" ? "Text öffnen" : "Teil öffnen"}</Link></div>}
        <div className="mt-auto"><Primary className="w-full" onClick={next} disabled={!answered}>{k + 1 >= q.length ? "Ergebnis" : "Weiter"}</Primary></div>
      </main>
    </>
  );
}
