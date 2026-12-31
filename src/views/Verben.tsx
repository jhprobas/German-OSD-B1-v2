"use client";
import { WordPicture } from "@/components/WordPicture";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { speak } from "@/lib/speech";
import { VERBS, VLEVELS, verbQuiz, praesens, praeteritum, perfekt, type Verb, type VLevel, type VQ } from "@/lib/verbs";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";
import { PageHead } from "@/components/Shell";
import { FocusBar, Primary, Secondary } from "@/components/ui";
import { De } from "@/components/Words";

type Pick = VLevel | "alle";
const chip = (on: boolean) => `min-h-11 flex-none rounded-full px-4 text-[15px] ${on ? "bg-ink font-semibold text-paper" : "border border-line"}`;
/** Level mark. B2 and C1 are outlined: above the B1 exam. */
const Mark = ({ lv }: { lv: VLevel }) => <span className={`flex-none rounded-md px-1.5 text-[12px] leading-5 font-bold ${lv === "B2" || lv === "C1" ? "border-[1.5px] border-ink" : "bg-mark text-ink"}`}>{lv}</span>;

function Row({ v }: { v: Verb }) {
  const settings = useStore((s) => s.settings); const [open, setOpen] = useState(false);
  return (
    <li className="border-t border-line py-2.5">
      <div className="flex items-start gap-3">
        <button aria-expanded={open} onClick={() => setOpen(!open)} className="min-w-0 flex-1 text-left">
          <span className="flex items-center gap-2"><b lang="de" translate="no" className="text-[17px] break-words">{v.inf}</b><Mark lv={v.lv} /></span>
          <span lang="en" className="block text-[14px] text-ink-2">{v.en}</span>
          <span lang="de" translate="no" className="block text-[13px] text-mute">{perfekt(v)}</span>
        </button>
        <button aria-label={`Anhören: ${v.inf}`} onClick={() => speak(`${v.inf}. ${praesens(v)}. ${praeteritum(v)}. ${perfekt(v, v.aux === "sein" ? "ist" : "hat")}.`, settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button>
      </div>
      {open && (
        <div className="mt-2 rounded-xl bg-fog p-3.5">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]" translate="no">
            {[["Präsens", praesens(v)], ["Präteritum", praeteritum(v)], ["Perfekt", perfekt(v)]].map(([k, f]) => <div key={k} className="contents"><dt className="text-ink-2">{k}</dt><dd lang="de" className="font-semibold">{f}</dd></div>)}
          </dl>
          {(v.sep || v.refl) && <p className="mt-2 text-[14px] text-ink-2">{[v.sep && "trennbar", v.refl && "mit sich"].filter(Boolean).join(" · ")}</p>}
          <WordPicture word={v.inf} className="mt-2" />
          {v.note && <p className="mt-2 text-[14px]">{v.note}</p>}
          {v.ex && <div className="mt-2"><De as="p" text={v.ex} className="text-[16px]" /><En>{v.exEn}</En></div>}
        </div>
      )}
    </li>
  );
}

export function Verben() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts);
  const [lv, setLv] = useState<Pick>("alle"); const [q, setQ] = useState(""); const [max, setMax] = useState(40);
  useEffect(() => { const x = location.hash.slice(1) as VLevel; if (VLEVELS.includes(x)) setLv(x); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const hit = VERBS.filter((v) => (lv === "alle" || v.lv === lv) && (!t || [v.inf, v.en, v.p2, v.past].some((x) => x.toLowerCase().includes(t))));
    return t ? [...hit].sort((a, b) => Number(!a.inf.toLowerCase().startsWith(t)) - Number(!b.inf.toLowerCase().startsWith(t))) : hit;
  }, [lv, q]);
  const score = h ? attempts[`V-${lv}`] : undefined;
  return (
    <div className="max-w-[760px]">
      <Link href="/bibliothek/" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Bibliothek</Link>
      <PageHead title="Verben" sub={`${VERBS.length} Verben mit Präsens, Präteritum und Perfekt, nach Niveau.`} />
      <label className="mb-3 block"><span className="sr-only">Verb suchen, Deutsch oder Englisch</span><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setMax(40); }} placeholder="Verb suchen (Deutsch oder English)" className="min-h-[50px] w-full rounded-xl border border-line bg-card px-3.5 text-base text-ink" /></label>
      <div role="group" aria-label="Niveau" className="mb-3 flex flex-wrap gap-2">
        {(["alle", ...VLEVELS] as Pick[]).map((x) => <button key={x} aria-pressed={lv === x} onClick={() => { setLv(x); setMax(40); }} className={chip(lv === x)}>{x === "alle" ? "Alle" : x}</button>)}
      </div>
      <Secondary href={`/ueben/verben/#${lv}`}>Perfekt-Quiz {lv === "alle" ? "" : lv} · 10 Fragen{score?.done ? ` · zuletzt ${score.correct}/${score.total}` : ""}</Secondary>
      <p className="mt-4 mb-1 text-[14px] text-ink-2" aria-live="polite">{list.length} Verben{lv === "B2" || lv === "C1" ? " · über dem B1-Niveau" : ""}</p>
      <ul className="border-b border-line">{list.slice(0, max).map((v) => <Row key={v.inf} v={v} />)}</ul>
      {list.length > max && <div className="mt-3"><Secondary onClick={() => setMax(max + 60)}>Mehr anzeigen ({list.length - max})</Secondary></div>}
      <p className="mt-5 text-[13px] text-mute">Verbauswahl nach einer Liste von @nishatjillani (Instagram). Formen und Erklärungen selbst erstellt. Die Niveaus folgen den Wortlisten A1–B1, sonst sind sie geschätzt.</p>
    </div>
  );
}

export function VerbQuiz() {
  const finish = useStore((s) => s.finish), settings = useStore((s) => s.settings);
  const [lv, setLv] = useState<Pick>("alle"); const [qs, setQs] = useState<VQ[]>([]); const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null); const [wrong, setWrong] = useState<VQ[]>([]); const [done, setDone] = useState(false);
  const start = (l: Pick) => { setQs(verbQuiz(l)); setK(0); setPick(null); setWrong([]); setDone(false); };
  useEffect(() => { const x = location.hash.slice(1) as VLevel; const l: Pick = VLEVELS.includes(x) ? x : "alle"; setLv(l); start(l); }, []); // eslint-disable-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  const back = `/bibliothek/verben/${lv === "alle" ? "" : `#${lv}`}`, title = `Perfekt-Quiz${lv === "alle" ? "" : ` ${lv}`}`;
  if (!qs.length) return <FocusBar close={back} title={title} />;
  const right = qs.length - wrong.length;
  if (done) return (
    <><FocusBar close={back} title={title} sub="Ergebnis" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <div className="text-sm text-mute">Dein Ergebnis</div><h1 className="font-serif text-[44px] leading-none font-semibold">{right} von {qs.length}</h1>
        {wrong.length > 0 && <section aria-labelledby="vw"><h2 id="vw" className="mb-1 text-[15px] font-semibold">Zum Wiederholen</h2><ul>{wrong.map((x) => <li key={x.v.inf} className="border-t border-line py-2.5"><b lang="de">{x.v.inf}</b><span lang="de" className="block text-[15px]">{x.answer}</span></li>)}</ul></section>}
        <div className="mt-auto flex flex-col gap-2.5 pt-3"><Primary onClick={() => start(lv)}>10 neue Verben</Primary><Secondary href={back}>Zu den Verben</Secondary></div>
      </main></>
  );
  const x = qs[k], answered = pick !== null;
  const choose = (o: string) => { if (answered) return; setPick(o); if (o !== x.answer) setWrong((w) => [...w, x]); };
  const next = () => { if (k + 1 >= qs.length) { finish(`V-${lv}`, right, qs.length); setDone(true); } else { setK(k + 1); setPick(null); } };
  return (
    <><FocusBar close={back} title={title} sub={`Frage ${k + 1} von ${qs.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div><div className="flex items-center gap-2 text-sm text-mute"><Mark lv={x.v.lv} /><span lang="en">{x.v.en}</span></div><h1 lang="de" translate="no" className="mt-2 font-serif text-[30px] leading-snug font-semibold break-words">{x.v.inf}</h1><p className="text-[15px] text-ink-2">Wie heißt das Perfekt?</p></div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5" translate="no">
          {x.options.map((o) => { const st = !answered ? "border-line hover:border-ink" : o === x.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "border-line text-mute";
            return <button key={o} role="radio" aria-checked={pick === o} lang="de" onClick={() => choose(o)} className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 text-left text-[18px] ${st}`}>{o}{answered && o === x.answer && <Icon name="check" size={18} />}</button>; })}
        </div>
        <div aria-live="polite">{answered && <div className="flex items-center gap-3 rounded-2xl bg-fog p-4"><div className="min-w-0 flex-1"><b className="text-[15px]">{pick === x.answer ? "Richtig. Sag es laut." : "Nicht ganz."}</b><p lang="de" className="mt-1 text-[15px]">{praesens(x.v)} · {praeteritum(x.v)} · {x.answer}</p></div><button aria-label={`Anhören: ${x.answer}`} onClick={() => speak(x.answer, settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button></div>}</div>
        <div className="mt-auto pt-2"><Primary className="w-full" disabled={!answered} onClick={next}>{k + 1 >= qs.length ? "Ergebnis ansehen" : "Weiter"}</Primary></div>
      </main></>
  );
}
