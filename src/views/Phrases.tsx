"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { speak } from "@/lib/speech";
import { REDEMITTEL, WENDUNGEN, R_COUNT, W_COUNT, redemittelQuiz, wendungenQuiz, type PQ, type Phrase } from "@/lib/phrases";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";
import { PageHead } from "@/components/Shell";
import { FocusBar, Primary, Secondary } from "@/components/ui";
import { De } from "@/components/Words";

const Back = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />{children}</Link>;

function Row({ p }: { p: Phrase }) {
  const settings = useStore((s) => s.settings);
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
      <div className="min-w-0 flex-1"><De as="p" text={p.de} className="text-[17px] leading-snug" />{settings.showEn && <p className="mt-0.5 text-[14px] text-mute" lang="en">{p.en}</p>}</div>
      {p.tag && <span className="flex-none rounded-full bg-fog px-2.5 py-1 text-[12px] text-ink-2"><span className="sr-only">Anrede: </span>{p.tag}</span>}
      <button aria-label={`Anhören: ${p.de}`} onClick={() => speak(p.de.replace(/…/g, ""), settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button>
    </li>
  );
}
function QuizStrip({ href, title, sub, k }: { href: string; title: string; sub: string; k: string }) {
  const h = useHydrated(); const a = useStore((s) => s.attempts[k]);
  return (
    <section className="mb-5 flex flex-col gap-3 rounded-2xl bg-mark px-4 py-3.5 text-ink md:flex-row md:items-center md:px-5">
      <span className="flex-1"><b className="text-[16px]">{title}</b><span className="block text-[14px]">{sub}{h && a?.done ? ` · zuletzt ${a.correct}/${a.total}` : ""}</span></span>
      <Link href={href} className="flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-ink px-6 font-semibold text-paper">Quiz starten <Icon name="play" size={14} /></Link>
    </section>
  );
}

/** Ready-made sentences by exam part and situation. */
export function Redemittel() {
  const [id, setId] = useState(REDEMITTEL[0].id);
  useEffect(() => { const x = location.hash.slice(1); if (REDEMITTEL.some((t) => t.id === x)) setId(x); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const t = REDEMITTEL.find((x) => x.id === id)!;
  return (
    <>
      <Back href="/bibliothek/">Bibliothek</Back>
      <PageHead title="Redemittel" sub={`${R_COUNT} fertige Sätze für die Prüfung, nach Situation sortiert`} />
      <div role="tablist" aria-label="Prüfungsteil" className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {REDEMITTEL.map((x) => <button key={x.id} role="tab" aria-selected={x.id === id} onClick={() => { setId(x.id); history.replaceState(null, "", `#${x.id}`); }} className={`min-h-11 flex-none rounded-full px-4 text-[15px] ${x.id === id ? "bg-ink font-semibold text-paper" : "border border-line"}`}>{x.de}</button>)}
      </div>
      <QuizStrip href={`/ueben/redemittel/${t.id}/`} title={t.sub} sub="Quiz: Welcher Satz passt zur Situation?" k={`R-${t.id}`} />
      <p className="mb-4 text-[13px] text-mute">„du“: für Freunde und deinen Prüfungspartner. „Sie“: formell.</p>
      <div className="md:columns-2 md:gap-10">
        {t.groups.map((g) => <section key={g.name} aria-label={g.name} className="mb-6 break-inside-avoid"><h2 className="border-b border-ink pb-1.5 text-[17px] font-semibold">{g.name}</h2><ul>{g.list.map((p) => <Row key={p.de} p={p} />)}</ul></section>)}
      </div>
    </>
  );
}

/** Fixed expressions: search across all topics, or open one topic. */
export function Wendungen() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts); const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const hits = useMemo(() => (s.length < 2 ? [] : WENDUNGEN.flatMap((t) => t.list.filter((p) => p.de.toLowerCase().includes(s) || p.en.toLowerCase().includes(s)).map((p) => ({ p, t })))), [s]);
  return (
    <>
      <Back href="/bibliothek/">Bibliothek</Back>
      <PageHead title="Wendungen" sub={`${W_COUNT} feste Ausdrücke zu ${WENDUNGEN.length} Prüfungsthemen`} />
      <label className="mb-5 flex min-h-[50px] items-center gap-2.5 rounded-[14px] bg-fog px-3.5 text-mute">
        <Icon name="search" size={18} /><span className="sr-only">Wendung suchen</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Wendung suchen, Deutsch oder Englisch" className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute" />
      </label>
      {s.length >= 2 ? (
        <section aria-live="polite" className="max-w-[760px]"><h2 className="mb-1 text-sm text-mute">{hits.length ? `${hits.length} Treffer` : "Keine Treffer. Versuche ein kürzeres Wort."}</h2><ul>{hits.map(({ p }) => <Row key={p.de} p={p} />)}</ul></section>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4">
          {WENDUNGEN.map((t) => { const a = h ? attempts[`W-${t.id}`] : undefined; return (
            <li key={t.id}><Link href={`/bibliothek/wendungen/${t.id}/`} className="flex h-full min-h-[104px] flex-col rounded-2xl border border-line p-3.5 hover:border-ink md:p-5">
              <b className="text-[16px] leading-snug md:text-[18px]">{t.de}</b><span lang="en" className="text-[13px] text-mute">{t.en}</span>
              <span className="mt-auto flex items-center justify-between pt-2 text-[13px] text-ink-2">{t.list.length} Ausdrücke{a?.done && <span className="rounded-full bg-mark px-2 py-0.5 font-semibold text-ink">{a.correct}/{a.total}</span>}</span>
            </Link></li>); })}
        </ul>
      )}
    </>
  );
}
export function WendungenThema({ id }: { id: string }) {
  const i = WENDUNGEN.findIndex((t) => t.id === id), t = WENDUNGEN[i], next = WENDUNGEN[(i + 1) % WENDUNGEN.length];
  return (
    <>
      <Back href="/bibliothek/wendungen/">Alle Themen</Back>
      <PageHead title={t.de} sub={`${t.list.length} feste Ausdrücke`} />
      <QuizStrip href={`/ueben/wendungen/${t.id}/`} title="Kannst du sie schon?" sub="Quiz: 10 Fragen, Englisch → Deutsch" k={`W-${t.id}`} />
      <ul className="md:columns-2 md:gap-10">{t.list.map((p) => <Row key={p.de} p={p} />)}</ul>
      <div className="mt-6"><Secondary href={`/bibliothek/wendungen/${next.id}/`}>Weiter: {next.de}</Secondary></div>
    </>
  );
}

/** Quiz for both lists. R: situation -> sentence. W: English -> expression. */
export function PhraseQuiz({ kind, id }: { kind: "R" | "W"; id: string }) {
  const finish = useStore((s) => s.finish);
  const r = kind === "R" ? REDEMITTEL.find((t) => t.id === id) : undefined, w = kind === "W" ? WENDUNGEN.find((t) => t.id === id) : undefined;
  const title = (r ?? w)!.de, back = r ? `/bibliothek/redemittel/#${id}` : `/bibliothek/wendungen/${id}/`;
  const [qs, setQs] = useState<PQ[]>([]); const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null); const [right, setRight] = useState(0); const [wrong, setWrong] = useState<PQ[]>([]); const [done, setDone] = useState(false);
  const start = () => { setQs(r ? redemittelQuiz(r) : wendungenQuiz(w!)); setK(0); setPick(null); setRight(0); setWrong([]); setDone(false); };
  if (!qs.length) return (
    <><FocusBar close={back} title={title} sub="10 Fragen" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">{r ? "Welcher Satz passt?" : "Wie heißt das auf Deutsch?"}</h1>
        <div><p className="text-[16px] text-ink-2">{r ? "Du liest eine Situation aus der Prüfung. Wähle den Satz, den du dann sagst oder schreibst." : "Du liest einen Ausdruck auf Englisch. Wähle die deutsche Wendung."}</p><En>{r ? "You read a situation from the exam. Choose the sentence you would say or write." : "You read an expression in English. Choose the German one."}</En></div>
        <div className="mt-auto"><Primary className="w-full" onClick={start}>Starten</Primary></div>
      </main></>
  );
  if (done) return (
    <><FocusBar close={back} title={title} sub="Ergebnis" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <div className="text-sm text-mute">Dein Ergebnis</div><h1 className="font-serif text-[44px] leading-none font-semibold">{right} von {qs.length}</h1>
        <p className="text-[16px]">{right >= 9 ? "Sehr sicher." : right >= 7 ? "Gut. Schau dir die Fehler an." : "Lies die Liste noch einmal laut und versuche es dann erneut."}</p>
        {wrong.length > 0 && <section aria-labelledby="pw"><h2 id="pw" className="text-[15px] font-semibold">Zum Wiederholen</h2><ul>{wrong.map((q) => <Row key={q.answer} p={{ de: q.answer, en: q.whyEn }} />)}</ul></section>}
        <div className="mt-auto flex flex-col gap-2.5 pt-3"><Primary onClick={start}>Nochmal</Primary><Secondary href={back}>Zur Liste</Secondary></div>
      </main></>
  );
  const q = qs[k], answered = pick !== null;
  const choose = (o: string) => { if (answered) return; setPick(o); if (o === q.answer) setRight((n) => n + 1); else setWrong((x) => [...x, q]); };
  const next = () => { if (k + 1 >= qs.length) { finish(`${kind}-${id}`, right, qs.length); setDone(true); } else { setK(k + 1); setPick(null); } };
  return (
    <><FocusBar close={back} title={title} sub={`Frage ${k + 1} von ${qs.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div><div className="text-sm text-mute">{r ? "Situation" : "Auf Deutsch?"}</div><p className="mt-1.5 font-serif text-[26px] leading-snug font-semibold" lang={r ? "de" : "en"}>{q.ask}</p>{q.askEn && <En>{q.askEn}</En>}</div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5" translate="no">
          {q.options.map((o) => { const st = !answered ? "border-line hover:border-ink" : o === q.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "border-line opacity-50";
            return <button key={o} role="radio" aria-checked={pick === o} onClick={() => choose(o)} className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left text-[17px] leading-snug ${st}`} lang="de">{o}{answered && o === q.answer && <Icon name="check" size={18} className="flex-none" />}</button>; })}
        </div>
        <div aria-live="polite">{answered && <div className="rounded-2xl bg-fog p-4"><div className="text-[15px] font-semibold">{pick === q.answer ? "Richtig." : "Nicht ganz."}</div><p className="mt-1 text-[15px]">{q.why}</p><En>{q.whyEn}</En></div>}</div>
        <div className="mt-auto pt-2"><Primary className="w-full" disabled={!answered} onClick={next}>{k + 1 >= qs.length ? "Ergebnis ansehen" : "Weiter"}</Primary></div>
      </main></>
  );
}
