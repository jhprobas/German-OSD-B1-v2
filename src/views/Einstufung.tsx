"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { makeQuiz } from "@/lib/konj";
import { STRATEGY_TITLES, HOEREN_TITLES, SCHREIBEN_TITLES, SPRECHEN_TITLES } from "@/lib/path";
import pool from "@/content/placement.json";
import { En } from "@/components/En";
import { FocusBar, Primary, Secondary, Bar } from "@/components/ui";

type Item = { kind: "vocab" | "verb"; lv: "A1" | "A2" | "B1" | "V"; de: string; en: string; options: string[]; answer: string; note?: string };
const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const PLAN: [("A1" | "A2" | "B1"), number][] = [["A1", 3], ["A2", 3], ["B1", 4]];

function build(): Item[] {
  const items: Item[] = [];
  for (const [lv, n] of PLAN) {
    shuffle(pool.filter((p) => p.l === lv)).slice(0, n).forEach((p) => items.push({ kind: "vocab", lv, de: `${p.a ? p.a + " " : ""}${p.w}`, en: "Was bedeutet das Wort?", options: shuffle([p.ok, ...p.d]), answer: p.ok }));
  }
  makeQuiz("alle", 5).forEach((q) => items.push({ kind: "verb", lv: "V", de: `${q.pron} …  (${q.verb.inf})`, en: q.verb.en, options: q.options, answer: q.answer, note: q.why.split("\u0001")[0] }));
  return items;
}

export function Einstufung() {
  const finish = useStore((s) => s.finish); const seeStrategy = useStore((s) => s.seeStrategy);
  const [qs, setQs] = useState<Item[]>([]); const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null);
  const [res, setRes] = useState<boolean[]>([]); const [done, setDone] = useState(false); const [skipped, setSkipped] = useState(false);
  const start = () => { setQs(build()); setK(0); setPick(null); setRes([]); setDone(false); setSkipped(false); };
  if (!qs.length) return (
    <>
      <FocusBar close="/" title="Einstufung" sub="15 Fragen · ca. 8 Minuten" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">Wo stehst du?</h1>
        <p className="text-[16px] text-ink-2">10 Wörter aus A1, A2 und B1 und 5 Verbformen. Danach bekommst du einen Vorschlag für deinen Start. Rate nicht: „Ich weiß es nicht“ ist erlaubt und zählt als offen.</p>
        <En>10 words from A1, A2 and B1 and 5 verb forms. Then you get a suggestion where to start. Don’t guess: “I don’t know” is fine.</En>
        <p className="rounded-2xl bg-fog p-4 text-[14px] text-ink-2">Das ist keine ÖSD-Prüfung. Die Einstufung misst Wortschatz und Verbformen, nicht Lesen, Hören, Schreiben oder Sprechen.<En>This is not an ÖSD test. It measures vocabulary and verb forms, not the four skills.</En></p>
        <div className="mt-auto"><Primary className="w-full" onClick={start}>Starten</Primary></div>
      </main>
    </>
  );
  const q = qs[k]; const answered = pick !== null;
  const choose = (o: string) => { if (answered) return; setPick(o); };
  const next = () => {
    const r = [...res, pick === q.answer]; setRes(r);
    if (k + 1 >= qs.length) { finish("E-1", r.filter(Boolean).length, r.length); setDone(true); } else { setK(k + 1); setPick(null); }
  };
  if (done) {
    const by = (lv: Item["lv"]) => { const ix = qs.map((x, i) => (x.lv === lv ? i : -1)).filter((i) => i >= 0); return { ok: ix.filter((i) => res[i]).length, n: ix.length }; };
    const a1 = by("A1"), a2 = by("A2"), b1 = by("B1"), v = by("V"); const total = res.filter(Boolean).length;
    const strong = total >= 12, weak = total < 8;
    const skip = () => {
      STRATEGY_TITLES.forEach((_, i) => seeStrategy(`lesen-${i + 1}`)); HOEREN_TITLES.forEach((_, i) => seeStrategy(`hoeren-${i + 1}`));
      SCHREIBEN_TITLES.forEach((_, i) => seeStrategy(`schreiben-${i + 1}`)); SPRECHEN_TITLES.forEach((_, i) => seeStrategy(`sprechen-${i + 1}`)); setSkipped(true);
    };
    return (
      <>
        <FocusBar close="/" title="Einstufung" sub="Ergebnis" />
        <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
          <div className="text-sm text-mute">Dein Ergebnis</div>
          <h1 className="font-serif text-[44px] leading-none font-semibold">{total} von {res.length}</h1>
          <p className="text-[16px]">{strong ? "Stark. Wortschatz und Verbformen sind schon auf B1-Weg." : weak ? "Du fängst am besten mit den Grundlagen an. Das ist ein guter Plan, kein Problem." : "Solide Basis. Du startest mit dem normalen Pfad."}</p>
          <ul className="flex flex-col gap-3">
            {[["Wörter A1", a1], ["Wörter A2", a2], ["Wörter B1", b1], ["Verbformen", v]].map(([t, x]) => { const s = x as { ok: number; n: number }; return (
              <li key={t as string}><div className="mb-1 flex justify-between text-[15px]"><span>{t as string}</span><b className="tabular-nums">{s.ok}/{s.n}</b></div><Bar value={(s.ok / s.n) * 100} h={6} /></li>); })}
          </ul>
          <section className="rounded-2xl bg-fog p-4 text-[15px]">
            {weak && <p>Wiederhole zuerst A1- und A2-Wörter in der <Link href="/bibliothek/" className="font-semibold underline">Bibliothek</Link> (10 Wörter pro Tag) und die Verben unter <Link href="/bibliothek/konjugation/" className="font-semibold underline">Konjugation</Link>. Parallel läuft dein Lernpfad weiter.</p>}
            {!weak && !strong && <p>Mach den Lernpfad wie geplant. Wenn A2-Wörter oder Verben unsicher waren, wiederhole sie in der Bibliothek.</p>}
            {strong && <p>Du kannst die Strategiekarten überspringen und gleich mit den echten Prüfungsteilen beginnen. Die Karten bleiben im Lernpfad lesbar.</p>}
          </section>
          <div className="mt-auto flex flex-col gap-2.5 pt-3">
            {strong && !skipped && <Primary onClick={skip}>Strategiekarten überspringen</Primary>}
            {skipped && <p className="text-[14px] text-ink-2">Erledigt. Dein Lernpfad startet bei Teil für Teil.</p>}
            <Primary href="/">Zu Heute</Primary><Secondary onClick={start}>Nochmal</Secondary>
          </div>
        </main>
      </>
    );
  }
  return (
    <>
      <FocusBar close="/" title="Einstufung" sub={`Frage ${k + 1} von ${qs.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div>
          <div className="text-sm text-mute">{q.kind === "vocab" ? "Was bedeutet das Wort?" : <>Welche Form passt? · <span lang="en">{q.en}</span></>}</div>
          <p className="mt-2 font-serif text-[34px] leading-tight font-semibold">{q.de}</p>
        </div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5">
          {q.options.map((o) => {
            const state = !answered ? "" : o === q.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "opacity-50";
            return <button key={o} role="radio" aria-checked={pick === o} onClick={() => choose(o)} className={`flex min-h-14 items-center justify-between rounded-2xl border-[1.5px] px-4 text-left text-[18px] ${state || "border-line hover:bg-fog"}`}>{o}</button>;
          })}
          {!answered && <button onClick={() => choose("\u2014")} className="min-h-12 rounded-2xl text-[15px] font-semibold text-ink-2 hover:bg-fog">Ich weiß es nicht<span lang="en" className="ml-2 font-normal text-mute">I don’t know</span></button>}
        </div>
        {answered && <p className="text-[14px] text-ink-2">{pick === q.answer ? "Richtig." : `Gesucht war: ${q.answer}.`}{q.note ? ` ${q.note}` : ""}</p>}
        <div className="mt-auto"><Primary className="w-full" onClick={next} disabled={!answered}>{k + 1 >= qs.length ? "Ergebnis" : "Weiter"}</Primary></div>
      </main>
    </>
  );
}
