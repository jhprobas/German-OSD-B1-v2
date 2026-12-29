"use client";
import Link from "next/link";
import { trickFor } from "@/lib/tricks";
import { useEffect, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { speak } from "@/lib/speech";
import { CATS, PRON, RULES, VERBS, byCat, isIrregularForm, makeQuiz, shown, type KCat, type KVerb, type Q } from "@/lib/konj";
import { ZQUIZ, isZKind, makeZ, type ZKind } from "@/lib/zeiten";
import { Zeitformen } from "./Zeitformen";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";
import { PageHead } from "@/components/Shell";
import { FocusBar, Primary, Secondary } from "@/components/ui";

const TABS = [{ id: "regeln", de: "Regeln", en: "Rules" }, { id: "zeitformen", de: "Zeitformen", en: "Tenses" }, ...CATS.slice(1)] as { id: string; de: string; en: string }[];
const INTRO: Record<string, [string, string]> = {
  regular: ["Regelmäßige Verben. Stamm + Endung, keine Überraschungen.", "Regular verbs. Stem + ending, no surprises."],
  irregular: ["Verben mit Vokalwechsel oder Sonderform. Gelb = Form weicht vom Muster ab.", "Verbs with a vowel change or special form. Yellow = form differs from the pattern."],
  trennbar: ["Trennbare Verben. Das Verb steht vorn, die Vorsilbe am Ende.", "Separable verbs. The verb is in front, the prefix at the end."],
  modal: ["Modalverben, werden und wissen. Bei ich und er/sie/es ist die Form gleich.", "Modal verbs, werden and wissen. Ich and er/sie/es share one form."],
};

function Form({ v, i }: { v: KVerb; i: number }) {
  const odd = isIrregularForm(v, i);
  return <span className={odd ? "rounded bg-mark px-1" : ""}>{shown(v, i)}</span>;
}

function VerbList({ cat }: { cat: KCat }) {
  const settings = useStore((s) => s.settings);
  const [open, setOpen] = useState<string | null>(null);
  const vs = byCat(cat);
  const say = (v: KVerb, i: number) => speak(`${PRON[i] === "er/sie/es" ? "er" : PRON[i] === "sie/Sie" ? "sie" : PRON[i]} ${v.prefix ? v.forms[i] + " " + v.prefix : v.forms[i]}`, settings);
  return (
    <>
      <p className="mb-1 text-[15px] text-ink-2">{INTRO[cat][0]}</p>
      <En className="mb-3">{INTRO[cat][1]}</En>
      {/* Phone: one verb per row, tap to open the six forms. */}
      <ul className="border-t border-line md:hidden">
        {vs.map((v) => { const o = open === v.inf; return (
          <li key={v.inf} className="border-b border-line">
            <button aria-expanded={o} onClick={() => setOpen(o ? null : v.inf)} className="flex min-h-14 w-full items-center gap-3 py-3 text-left">
              <span className="min-w-0 flex-1"><b className="block text-[18px] font-semibold">{v.inf}</b><span lang="en" className="block truncate text-sm text-mute">{v.en}</span></span>
              <Icon name="down" size={18} className={`text-mute transition-transform ${o ? "rotate-180" : ""}`} />
            </button>
            {o && (
              <div className="mb-3 rounded-xl bg-fog px-3.5 py-1.5">
                {v.note && <p className="py-1 text-[13px] text-ink-2">{v.note}</p>}
                {PRON.map((p, i) => (
                  <div key={p} className="flex items-center gap-3 border-b border-line py-1.5 last:border-0">
                    <span className="w-20 text-sm text-mute">{p}</span><span className="flex-1 text-[17px]"><Form v={v} i={i} /></span>
                    <button aria-label={`${p} ${v.forms[i]} anhören`} onClick={() => say(v, i)} className="flex size-10 items-center justify-center rounded-full border border-line bg-card"><Icon name="speaker" size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </li>); })}
      </ul>
      {/* Desktop: the full table. */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-[15px]">
          <thead><tr className="text-left text-[13px] text-mute"><th scope="col" className="py-2 pr-3 font-medium">Infinitiv</th>{PRON.map((p) => <th key={p} scope="col" className="px-2 py-2 font-medium">{p}</th>)}</tr></thead>
          <tbody>{vs.map((v) => (
            <tr key={v.inf} className="border-t border-line">
              <th scope="row" className="py-2.5 pr-3 text-left font-semibold">{v.inf}<span lang="en" className="block text-[12px] font-normal text-mute">{v.en}</span></th>
              {PRON.map((p, i) => <td key={p} className="px-2 py-2.5"><Form v={v} i={i} /></td>)}
            </tr>))}</tbody>
        </table>
      </div>
    </>
  );
}

function Rules() {
  return (
    <ol className="flex max-w-[760px] flex-col gap-3">
      {RULES.map((r) => (
        <li key={r.id} className="rounded-2xl border border-line p-4">
          <h3 className="text-[17px] font-semibold">{r.de}</h3><En className="-mt-0.5 mb-2">{r.en}</En>
          <p className="text-[16px] leading-relaxed">{r.body[0]}</p><En>{r.body[1]}</En>
          <ul className="mt-3 flex flex-col gap-1.5 rounded-xl bg-fog p-3">
            {r.ex.map(([de, en], i) => <li key={i} className="text-[15px]">{de}{en && <En>{en}</En>}</li>)}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function KonjugationView() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts);
  const [tab, setTab] = useState("regeln");
  useEffect(() => { if (location.hash === "#zeitformen") setTab("zeitformen"); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const pick = (t: string) => { setTab(t); history.replaceState(null, "", t === "zeitformen" ? "#zeitformen" : location.pathname); };
  const quizzes: { id: string; de: string; en: string }[] = tab === "zeitformen" ? ZQUIZ : CATS;
  return (
    <>
      <Link href="/bibliothek/" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Bibliothek</Link>
      <PageHead title="Konjugation" sub={`${VERBS.length} Verben im Präsens, Präteritum und Perfekt`} />
      <section className="mb-5 rounded-2xl bg-mark p-4" aria-labelledby="qz">
        <h2 id="qz" className="text-[17px] font-semibold">Quiz · 10 Fragen</h2>
        <En className="-mt-0.5 mb-2.5 text-ink-2">Pick the right form. You see the rule after every answer.</En>
        <div className="flex flex-wrap gap-2">
          {quizzes.map((c) => { const a = h ? attempts[`K-${c.id}`] : undefined; return (
            <Link key={c.id} href={`/ueben/konjugation/${c.id}/`} className="flex min-h-11 flex-col justify-center rounded-xl border border-ink bg-card px-3.5 py-1 text-sm font-semibold hover:bg-fog">
              {c.de}{a?.done ? <span className="text-xs font-normal text-mute">zuletzt {a.correct}/{a.total}</span> : <span lang="en" className="text-xs font-normal text-mute">{c.en}</span>}
            </Link>); })}
        </div>
      </section>
      <div role="tablist" aria-label="Konjugation" className="mb-4 flex gap-5 overflow-x-auto border-b border-line">
        {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => pick(t.id)} className={`-mb-px min-h-11 flex-none border-b-2 py-2 text-[15px] ${tab === t.id ? "border-ink font-semibold" : "border-transparent text-mute"}`}>{t.de}</button>)}
      </div>
      {tab === "regeln" ? <Rules /> : tab === "zeitformen" ? <Zeitformen /> : <VerbList cat={tab as KCat} />}
    </>
  );
}

export function KonjugationQuiz({ cat }: { cat: KCat | "alle" | ZKind }) {
  const finish = useStore((s) => s.finish); const kMiss = useStore((s) => s.kMiss);
  const [qs, setQs] = useState<Q[]>(() => []);
  const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null); const [right, setRight] = useState(0); const [wrong, setWrong] = useState<Q[]>([]); const [done, setDone] = useState(false);
  const zk = isZKind(cat) ? ZQUIZ.find((q) => q.id === cat)! : null;
  const label = zk?.de ?? CATS.find((c) => c.id === cat)?.de ?? "", title = zk ? zk.de : `Konjugation · ${label}`;
  const back = `/bibliothek/konjugation/${zk ? "#zeitformen" : ""}`;
  const start = () => { setQs(isZKind(cat) ? makeZ(cat, 10) : makeQuiz(cat, 10)); setK(0); setPick(null); setRight(0); setWrong([]); setDone(false); };
  if (!qs.length) return (
    <>
      <FocusBar close={back} title={title} sub="10 Fragen" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">{zk ? zk.de : "Welche Form passt?"}</h1>
        <p className="text-[16px] text-ink-2">{zk ? zk.ask[0] : "Du bekommst ein Pronomen und ein Verb. Wähle die richtige Form im Präsens."}</p><En>{zk ? zk.ask[1] : "You get a pronoun and a verb. Choose the right present-tense form."}</En>
        <div className="mt-auto"><Primary className="w-full" onClick={start}>Starten</Primary></div>
      </main>
    </>
  );
  if (done) return (
    <>
      <FocusBar close={back} title={title} sub="Ergebnis" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <div className="text-sm text-mute">Dein Ergebnis</div>
        <h1 className="font-serif text-[44px] leading-none font-semibold">{right} von {qs.length}</h1>
        <p className="text-[16px]">{right >= 9 ? "Sehr sicher." : right >= 7 ? "Gut. Schau dir die Fehler an." : "Lies noch einmal die Regeln und versuche es dann erneut."}</p>
        {wrong.length > 0 && (
          <section aria-labelledby="fx"><h2 id="fx" className="mb-2 text-[15px] font-semibold">Zum Wiederholen</h2>
            <ul className="divide-y divide-line border-y border-line">{wrong.map((q, i) => <li key={i} className="py-2.5 text-[16px]"><b>{q.verb.inf}</b> · {q.gap ? q.gap[0] : `${q.pron} `}<b className="rounded bg-mark px-1">{q.answer}</b>{q.gap ? q.gap[1] : q.verb.prefix ? ` … ${q.verb.prefix}` : ""}</li>)}</ul>
          </section>)}
        <div className="mt-auto flex flex-col gap-2.5 pt-3"><Primary onClick={start}>Nochmal</Primary><Secondary href={back}>Zu den Regeln</Secondary></div>
      </main>
    </>
  );
  const q = qs[k], [whyDe, whyEn] = q.why.split("\u0001"), answered = pick !== null;
  const next = () => { if (k + 1 >= qs.length) { finish(`K-${cat}`, right, qs.length); setDone(true); } else { setK(k + 1); setPick(null); } };
  const choose = (o: string) => { if (answered) return; setPick(o); if (o === q.answer) setRight((r) => r + 1); else { setWrong((w) => [...w, q]); const key = q.miss ?? (q.p !== undefined ? `K#${q.verb.inf}#${q.p}` : ""); if (key) kMiss(key); } };
  return (
    <>
      <FocusBar close={back} title={title} sub={`Frage ${k + 1} von ${qs.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div>
          <div className="text-sm text-mute">{q.verb.inf} · <span lang="en">{q.verb.en}</span></div>
          {q.gap
            ? <><p className="mt-2 font-serif text-[30px] leading-snug font-semibold" lang="de" translate="no">{q.gap[0]}<span className="border-b-2 border-ink px-3">{answered ? q.answer : "\u00a0\u00a0\u00a0\u00a0"}</span>{q.gap[1]}</p>{q.en && <En className="mt-1">{q.en}</En>}</>
            : <p className="mt-2 font-serif text-[34px] leading-tight font-semibold">{q.pron} <span className="border-b-2 border-ink px-3">{answered ? q.answer : "\u00a0\u00a0\u00a0\u00a0"}</span>{q.verb.prefix ? <span> … {q.verb.prefix}</span> : null}</p>}
        </div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5">
          {q.options.map((o) => {
            const state = !answered ? "" : o === q.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "opacity-50";
            return <button key={o} role="radio" aria-checked={pick === o} onClick={() => choose(o)} className={`flex min-h-14 items-center justify-between rounded-2xl border-[1.5px] px-4 text-left text-[18px] ${state || "border-line hover:border-ink"}`}>{o}{answered && o === q.answer && <Icon name="check" size={18} />}</button>;
          })}
        </div>
        <div aria-live="polite">
          {answered && (
            <div className="rounded-2xl bg-fog p-4"><div className="text-[15px] font-semibold">{pick === q.answer ? "Richtig." : "Nicht ganz."}</div><p className="mt-1 text-[15px]">{whyDe}</p><En>{whyEn}</En></div>
          )}
          {answered && pick !== q.answer && (() => { const t = trickFor(q, cat); return (
            <div className="mt-2.5 rounded-2xl bg-mark p-4 text-ink"><div className="text-[15px] font-semibold">Trick</div><p className="mt-1 text-[15px]">{t.de}</p><En className="!text-ink-2">{t.en}</En><Link href={t.href} target="_blank" className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4">{t.link}<span className="sr-only"> (öffnet einen neuen Tab)</span></Link></div>); })()}
        </div>
        <div className="mt-auto pt-2"><Primary className="w-full" disabled={!answered} onClick={next}>{k + 1 >= qs.length ? "Ergebnis ansehen" : "Weiter"}</Primary></div>
      </main>
    </>
  );
}
