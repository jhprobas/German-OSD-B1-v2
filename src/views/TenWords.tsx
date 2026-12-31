"use client";
import { WordPicture } from "@/components/WordPicture";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { loadLookup, loadExtra, type Extra } from "@/lib/lookup";
import { speak } from "@/lib/speech";
import { todayKey } from "@/lib/daily";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";
import { Bar, FocusBar, Primary, Secondary } from "@/components/ui";

type W = { key: string; base: string; art: string; level: string; means: string[] };
type Q = { w: W; opts: string[] };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const full = (w: W) => (w.art ? `${w.art} ${w.base}` : w.base);

/** Daily 10 words: flip cards, details with examples and synonyms, then a 10-question test that feeds the review schedule. */
export function TenWords({ pool }: { pool: string[] }) {
  const h = useHydrated(); const { srs, grade, settings, setSettings } = useStore();
  const [deck, setDeck] = useState<W[] | null>(null);
  useEffect(() => {
    if (!h || deck) return;
    loadLookup().then((d) => {
      const keys = pool.filter((k) => d.words[k] && !srs[k] && d.words[k][2]?.length).slice(0, 10);
      setDeck(keys.map((k) => ({ key: k, base: d.words[k][0], art: d.words[k][1], level: d.words[k][3], means: d.words[k][2] })));
    });
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mode, setMode] = useState<"cards" | "detail" | "test" | "done">("cards");
  const [i, setI] = useState(0); const [flip, setFlip] = useState(false);
  const [extra, setExtra] = useState<Record<string, Extra | null>>({});
  const cur = deck?.[i];
  useEffect(() => { if (cur && !(cur.key in extra)) loadExtra(cur.key).then((x) => setExtra((e) => ({ ...e, [cur.key]: x }))); }, [cur, extra]);
  const quiz: Q[] = useMemo(() => (deck ? shuffle(deck).map((w) => ({ w, opts: shuffle([full(w), ...shuffle(deck.filter((o) => o.key !== w.key)).slice(0, 3).map(full)]) })) : []), [deck]);
  const [qi, setQi] = useState(0); const [pick, setPick] = useState<string | null>(null); const [right, setRight] = useState(0); const [wrong, setWrong] = useState<W[]>([]);
  const answer = (o: string) => { if (pick) return; const q = quiz[qi]; const ok = o === full(q.w); setPick(o); grade(q.w.key, ok ? 2 : 0); if (ok) setRight((r) => r + 1); else setWrong((w) => [...w, q.w]); };
  const nextQ = () => { if (qi + 1 >= quiz.length) { setMode("done"); setSettings({ wordsDay: todayKey() }); } else { setQi(qi + 1); setPick(null); } };

  if (!h || !deck) return <><FocusBar close="/" title="10 Wörter für heute" /><main className="mx-auto w-full max-w-[560px] flex-1 px-5 py-6"><div className="h-[340px] animate-pulse rounded-3xl bg-fog" /></main></>;
  if (!deck.length) return <><FocusBar close="/" title="10 Wörter für heute" /><main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-3 px-5 text-center"><h1 className="font-serif text-3xl font-semibold">Alle Wörter gesehen.</h1><p className="text-ink-2">Wiederhole deine fälligen Karten.</p><Primary href="/karten/faellig/">Fällige Karten</Primary></main></>;

  if (mode === "test" || mode === "done") {
    const q = quiz[qi];
    return (
      <>
        <FocusBar close="/" title="Wörter-Test" sub={mode === "done" ? "Fertig" : `Frage ${qi + 1} von ${quiz.length} · ${right} richtig`} />
        <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-5 py-6">
          {mode === "done" ? (
            <>
              <p className="text-[15px] font-semibold">{right >= 6 ? "Heute geschafft!" : "Abgegeben. Jeder Versuch zählt."}</p>
              <div className="flex items-baseline gap-3"><span className="font-serif text-[64px] leading-none font-semibold">{right}</span><span className="text-lg text-ink-2">von {quiz.length} richtig</span></div>
              <p className="text-ink-2">Falsche Wörter kommen morgen wieder, richtige erst in ein paar Tagen.</p>
              {wrong.length > 0 && <ul className="divide-y divide-line border-y border-line">{wrong.map((w) => <li key={w.key} className="flex items-baseline gap-3 py-2.5"><b className="flex-1" lang="de">{full(w)}</b><span className="text-ink-2" lang="en">{w.means[0]}</span></li>)}</ul>}
              <div className="mt-auto flex gap-2.5"><Secondary href="/">Zu Heute</Secondary><Primary className="flex-1" href="/karten/faellig/">Fällige Karten</Primary></div>
            </>
          ) : (
            <>
              <Bar value={(qi / quiz.length) * 100} h={6} label={`Frage ${qi + 1} von ${quiz.length}`} />
              <p className="text-[14px] text-mute">Welches deutsche Wort passt?</p>
              <h1 className="font-serif text-[28px] leading-tight font-semibold" lang="en">{q.w.means.slice(0, 2).join(", ")}</h1>
              <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5" translate="no">
                {q.opts.map((o) => { const ok = o === full(q.w), sel = pick === o;
                  const cls = !pick ? "border-[1.5px] border-line" : ok ? "border-2 border-ok bg-ok/10" : sel ? "border-2 border-bad bg-bad/10" : "border-[1.5px] border-line opacity-60";
                  return <button key={o} role="radio" aria-checked={sel} onClick={() => answer(o)} className={`flex min-h-14 items-center rounded-[14px] px-4 text-left text-[17px] ${cls}`} lang="de">{o}{pick && ok && <Icon name="check" size={18} className="ml-auto" />}</button>; })}
              </div>
              {pick && <p role="status" className="text-[15px] font-semibold">{pick === full(q.w) ? "Richtig." : `Richtig wäre: ${full(q.w)}`}</p>}
              <div className="mt-auto"><Primary className="w-full" disabled={!pick} onClick={nextQ}>{qi + 1 >= quiz.length ? "Ergebnis" : "Weiter"}</Primary></div>
            </>
          )}
        </main>
      </>
    );
  }

  const x = cur ? extra[cur.key] : null;
  if (mode === "detail" && cur) return (
    <>
      <FocusBar close="/" title={full(cur)} sub={`Wort ${i + 1} von ${deck.length}`} />
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-5 py-6">
        <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-fog px-3 py-1.5 text-sm">{cur.level}</span>{cur.art && <span className="rounded-full bg-fog px-3 py-1.5 text-sm">Nomen · {cur.art}</span>}
          <button onClick={() => speak(full(cur), settings)} aria-label="Anhören" className="ml-auto flex size-11 items-center justify-center rounded-full border border-line"><Icon name="speaker" size={18} /></button></div>
        <WordPicture word={cur.key} />
        <section><h2 className="text-[13px] text-mute">Bedeutung</h2><ol className="mt-1 list-decimal pl-5 text-[17px] leading-relaxed" lang="en">{cur.means.slice(0, 3).map((m) => <li key={m}>{m}</li>)}</ol></section>
        {x && x[0].length > 0 && <section className="border-t border-line pt-3"><h2 className="text-[13px] text-mute">Beispiele</h2>
          <ul className="mt-1.5 flex flex-col gap-3">{x[0].map(([de, en]) => <li key={de} className="flex items-start gap-2"><span className="flex-1"><span lang="de" className="block text-[16px]">{de}</span><En>{en}</En></span><button onClick={() => speak(de, settings)} aria-label="Beispiel anhören" className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button></li>)}</ul></section>}
        {x && x[1].length > 0 && <section className="border-t border-line pt-3"><h2 className="text-[13px] text-mute">Synonyme</h2><ul className="mt-1.5 flex flex-wrap gap-2">{x[1].map(([de, en]) => <li key={de} className="rounded-full bg-fog px-3 py-1.5 text-sm"><span lang="de">{de}</span><span lang="en" className="text-ink-2"> · {en}</span></li>)}</ul></section>}
        <div className="mt-auto"><Primary className="w-full" onClick={() => setMode("cards")}>Zurück zur Karte</Primary></div>
      </main>
    </>
  );

  return (
    <>
      <FocusBar close="/" title="10 Wörter für heute" sub={`Wort ${i + 1} von ${deck.length} · ca. 5 Min.`} />
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-5 py-6">
        {cur && <button onClick={() => setFlip((f) => !f)} aria-label={flip ? "Karte zurückdrehen" : "Karte umdrehen"} className="flex min-h-[300px] flex-col items-center justify-center gap-2 rounded-3xl bg-mark px-6 py-8 text-center text-ink">
          <span className="text-[13px]">Deutsch · {cur.level}</span>
          <span className="font-serif text-[36px] leading-tight font-semibold break-words" lang="de" translate="no">{full(cur)}</span>
          {flip && <WordPicture word={cur.key} still className="mt-2 max-w-[320px]" />}
          {flip ? <span className="mt-2 flex flex-col gap-1 text-[18px]" lang="en">{cur.means.slice(0, 3).map((m) => <span key={m}>{m}</span>)}</span> : <span className="mt-2 text-[13px]">Tippen zum Umdrehen</span>}
        </button>}
        {cur && <div className="flex items-center gap-2.5">
          <button aria-label="Vorheriges Wort" disabled={i === 0} onClick={() => { setI(i - 1); setFlip(false); }} className="flex size-11 items-center justify-center rounded-full border border-line disabled:opacity-40"><Icon name="back" size={18} /></button>
          <span className="flex-1 text-center text-sm text-ink-2">Wort {i + 1} von {deck.length}</span>
          <button aria-label="Anhören" onClick={() => speak(full(cur), settings)} className="flex size-11 items-center justify-center rounded-full border border-line"><Icon name="speaker" size={18} /></button>
          <button aria-label="Nächstes Wort" disabled={i >= deck.length - 1} onClick={() => { setI(i + 1); setFlip(false); }} className="flex size-11 items-center justify-center rounded-full border border-line disabled:opacity-40"><Icon name="chev" size={18} /></button>
        </div>}
        <div className="mt-auto flex gap-2.5"><Secondary onClick={() => setMode("detail")}>Details</Secondary><Primary className="flex-1" onClick={() => setMode("test")}>Test starten</Primary></div>
      </main>
    </>
  );
}
