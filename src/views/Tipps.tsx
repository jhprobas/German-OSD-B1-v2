"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore, useHydrated, type OwnTip } from "@/lib/store";
import { speak } from "@/lib/speech";
import { TIPPS, CATS, tippQuiz, plain, type Block, type Cat, type Line, type TQ } from "@/lib/tipps";
import { Rhythm } from "@/components/Rhythm";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";
import { PageHead } from "@/components/Shell";
import { FocusBar, Primary, Secondary } from "@/components/ui";
import { De } from "@/components/Words";

const KINDS: { id: OwnTip["kind"]; de: string }[] = [{ id: "wort", de: "Wort" }, { id: "satz", de: "Satz" }, { id: "trick", de: "Trick" }];
const Back = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />{children}</Link>;
const chip = (on: boolean) => `min-h-11 flex-none rounded-full px-4 text-[15px] ${on ? "bg-ink font-semibold text-paper" : "border border-line"}`;
function Say({ text }: { text: string }) {
  const settings = useStore((s) => s.settings);
  return <button aria-label={`Anhören: ${plain(text)}`} onClick={() => speak(plain(text), settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button>;
}

/** All tips, plus the learner's own ones. */
export function Tipps() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts); const tips = useStore((s) => s.tips);
  const [cat, setCat] = useState<Cat | "alle" | "meine">("alle"); const [add, setAdd] = useState(false);
  useEffect(() => { if (location.hash === "#meine") setCat("meine"); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const own = h ? Object.entries(tips).filter(([, t]) => !t.del).sort((a, b) => b[1].at - a[1].at) : [];
  const list = cat === "alle" ? TIPPS : TIPPS.filter((t) => t.cat === cat);
  return (
    <>
      <Back href="/bibliothek/">Bibliothek</Back>
      <PageHead title="Tipps & Tricks" sub="Muster statt Einzelwörter: einmal verstehen, oft benutzen." />
      <div role="group" aria-label="Tipps filtern" className="mb-4 flex flex-wrap gap-2">
        {([["alle", "Alle"], ...CATS.map((c) => [c.id, c.de]), ["meine", `Meine${own.length ? ` (${own.length})` : ""}`]] as [Cat | "alle" | "meine", string][]).map(([id, de]) => <button key={id} aria-pressed={cat === id} onClick={() => { setAdd(false); setCat(id); }} className={chip(cat === id)}>{de}</button>)}
      </div>
      {cat === "meine" ? <Meine own={own} add={add} /> : (
        <>
          <ul className="grid border-b border-line md:grid-cols-2 md:gap-x-10 md:border-0">
            {list.map((t) => { const a = h ? attempts[`T-${t.id}`] : undefined; return (
              <li key={t.id}><Link href={`/bibliothek/tipps/${t.id}/`} className="flex h-full items-center gap-3.5 border-t border-line py-3 hover:bg-fog">
                <span aria-hidden="true" className="flex h-[60px] w-[84px] flex-none items-center justify-center rounded-[14px] bg-mark font-serif text-[19px] font-semibold text-ink">{t.sign}</span>
                <span className="min-w-0 flex-1"><b className="block text-[16px] leading-snug">{t.title}</b><En>{t.titleEn}</En><span className="mt-0.5 block text-[13px] text-ink-2">{CATS.find((c) => c.id === t.cat)?.de} · ca. {t.min} Min.{a?.done ? ` · Quiz ${a.correct}/${a.total}` : ""}</span></span>
                <Icon name="chev" size={18} />
              </Link></li>); })}
          </ul>
          {cat === "alle" && <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-fog p-4 md:flex-row md:items-center"><div className="flex-1"><h2 className="font-semibold">Meine Tipps</h2><p className="text-[14px] text-ink-2">{own.length ? `${own.length} eigene ${own.length === 1 ? "Merkhilfe" : "Merkhilfen"}` : "Speichere Wörter, Sätze und Tricks, die dir helfen."}</p><En>Save words, sentences and tricks that help you.</En></div><Secondary onClick={() => { setAdd(!own.length); setCat("meine"); window.scrollTo(0, 0); }}>{own.length ? "Ansehen" : "Tipp hinzufügen"}</Secondary></div>}
        </>
      )}
    </>
  );
}

function Meine({ own, add }: { own: [string, OwnTip][]; add: boolean }) {
  const saveTip = useStore((s) => s.saveTip); const tips = useStore((s) => s.tips); const session = useRef<HTMLHeadingElement>(null);
  const [edit, setEdit] = useState<string | null>(add ? "neu" : null); const [gone, setGone] = useState<string | null>(null);
  const [kind, setKind] = useState<OwnTip["kind"]>("wort"); const [title, setTitle] = useState(""); const [note, setNote] = useState("");
  const open = (id: string) => { const t = id === "neu" ? null : tips[id]; setKind(t?.kind ?? "wort"); setTitle(t?.title ?? ""); setNote(t?.note ?? ""); setEdit(id); setGone(null); };
  const save = (e: React.FormEvent) => { e.preventDefault(); if (!title.trim() || !edit) return; saveTip(edit === "neu" ? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` : edit, { kind, title: title.trim(), note: note.trim() }); setEdit(null); setTimeout(() => session.current?.focus(), 0); };
  if (edit) return (
    <form onSubmit={save} className="flex max-w-[640px] flex-col gap-4">
      <h2 className="font-serif text-[26px] font-semibold">{edit === "neu" ? "Neuer Tipp" : "Tipp ändern"}</h2>
      <fieldset><legend className="mb-2 text-sm font-semibold">Was ist es?</legend><div className="flex gap-2">{KINDS.map((k) => <label key={k.id} className={`${chip(kind === k.id)} flex cursor-pointer items-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink`}><input type="radio" name="kind" className="sr-only" checked={kind === k.id} onChange={() => setKind(k.id)} />{k.de}</label>)}</div></fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Das will ich mir merken<input autoFocus required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-[50px] rounded-xl border border-line bg-card px-3.5 text-base font-normal text-ink" /></label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold"><span>Erklärung oder Beispiel <span className="font-normal text-mute">(optional)</span></span><textarea rows={4} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} className="rounded-xl border border-line bg-card px-3.5 py-3 text-base leading-relaxed font-normal text-ink" /></label>
      <p className="-mt-1 text-[14px] text-ink-2">Schreib auf Deutsch, Englisch oder Bangla. Nur du siehst deine Tipps.<En>Write in German, English or Bangla. Only you see your tips.</En></p>
      <div className="flex gap-2.5"><Secondary onClick={() => setEdit(null)}>Abbrechen</Secondary><button type="submit" disabled={!title.trim()} className="min-h-[52px] flex-1 rounded-[14px] bg-ink px-5 text-[15px] font-semibold text-paper disabled:opacity-40">Speichern</button></div>
    </form>
  );
  return (
    <section className="max-w-[760px]">
      <h2 ref={session} tabIndex={-1} className="sr-only">Meine Tipps</h2>
      <Primary className="w-full md:w-auto" onClick={() => open("neu")}>Tipp hinzufügen</Primary>
      <div aria-live="polite">{gone && tips[gone] && <p className="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-xl bg-fog px-4 text-[15px]">Tipp gelöscht.<button onClick={() => { const { kind: k, title: t, note: n } = tips[gone]; saveTip(gone, { kind: k, title: t, note: n }); setGone(null); }} className="min-h-11 font-semibold underline underline-offset-4">Rückgängig</button></p>}</div>
      {own.length === 0 ? <p className="mt-4 text-[15px] text-ink-2">Noch keine eigenen Tipps. Zum Beispiel: ein Wort, das du immer vergisst, oder ein Satz für Sprechen Teil 1.<En>No tips of your own yet. For example: a word you always forget, or a sentence for Sprechen Teil 1.</En></p> : (
        <ul className="mt-4 border-b border-line">
          {own.map(([id, t]) => (
            <li key={id} className="flex items-start gap-3 border-t border-line py-3">
              <div className="min-w-0 flex-1"><span className="text-[13px] text-mute">{KINDS.find((k) => k.id === t.kind)?.de}</span><De as="p" text={t.title} className="text-[17px] leading-snug font-semibold break-words" />{t.note && <De as="p" text={t.note} className="mt-0.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-ink-2" />}
                <div className="mt-1 flex gap-5 text-sm font-semibold"><button onClick={() => open(id)} aria-label={`Ändern: ${t.title}`} className="min-h-11 underline underline-offset-4">Ändern</button><button onClick={() => { saveTip(id, { kind: t.kind, title: t.title, note: t.note, del: true }); setGone(id); }} aria-label={`Löschen: ${t.title}`} className="min-h-11 underline underline-offset-4">Löschen</button></div></div>
              <Say text={t.title} />
            </li>))}
        </ul>)}
    </section>
  );
}

const Rule = ({ l, className = "" }: { l: Line; className?: string }) => <div className={`rounded-2xl bg-fog p-4 ${className}`}><De as="p" hi text={l.de} className="text-[16px] leading-relaxed" /><En>{l.en}</En></div>;
function BlockView({ b }: { b: Block }) {
  return (
    <section aria-label={b.key} className="border-t border-ink pt-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5"><h2 className="font-serif text-[28px] leading-tight font-semibold" lang="de" translate="no">{b.key}</h2><div className="text-[15px]">{b.de}<En>{b.en}</En></div></div>
      {b.words && <ul className="mt-3 grid grid-cols-2 gap-2">{b.words.map((w) => <li key={w.de} className="rounded-xl border border-line px-3 py-2"><De hi text={w.de} className="text-[16px] font-semibold break-words" /><En>{w.en}</En></li>)}</ul>}
      <ul className="mt-3 flex flex-col gap-3">{b.examples.map((x) => <li key={x.de} className="flex items-center gap-3"><div className="min-w-0 flex-1"><De as="p" hi text={x.de} className="text-[17px] leading-snug" /><En className="text-[14px]">{x.en}</En></div><Say text={x.de} /></li>)}</ul>
      {b.note && <Rule l={b.note} className="mt-3 !p-3" />}
    </section>
  );
}

/** One tip: idea, rule, examples, quiz. Tips with several sections show them as tabs. */
export function TippLektion({ id }: { id: string }) {
  const t = TIPPS.find((x) => x.id === id)!, tabs = t.sections.length > 1;
  const h = useHydrated(); const attempts = useStore((s) => s.attempts); const [k, setK] = useState(0);
  useEffect(() => { const n = Number(location.hash.slice(2)); if (tabs && n >= 1 && n <= t.sections.length) setK(n - 1); }, [tabs, t]); // eslint-disable-line react-hooks/set-state-in-effect
  const go = (n: number) => { setK(n); history.replaceState(null, "", `#g${n + 1}`); };
  const s = t.sections[k], all = h ? attempts[`T-${id}`] : undefined, part = h && tabs ? attempts[`T-${id}-${k + 1}`] : undefined;
  return (
    <>
      <Back href="/bibliothek/tipps/">Tipps & Tricks</Back>
      <header className="mb-4"><h1 className="max-w-[820px] font-serif text-[32px] leading-[1.08] font-semibold md:text-[44px]">{t.title}</h1><p className="mt-2 text-[15px] text-ink-2">{t.sub}</p></header>
      <div className="mb-5 max-w-[760px]"><De as="p" hi text={t.intro.de} className="text-[16px] leading-relaxed" /><En>{t.intro.en}</En></div>
      {tabs && <div role="tablist" aria-label="Gruppen" className="mb-4 grid grid-cols-2 gap-2 md:flex">{t.sections.map((x, i) => <button key={x.tab} role="tab" aria-selected={i === k} onClick={() => go(i)} className={`min-h-11 rounded-full px-2 text-[13px] whitespace-nowrap md:px-4 md:text-[15px] ${i === k ? "bg-ink font-semibold text-paper" : "border border-line"}`}>{x.tab}</button>)}</div>}
      {t.rhythm && <Rhythm t={t.rhythm} />}
      {s.rule && <Rule l={s.rule} className="mb-5" />}
      <div className="grid items-start gap-7 md:grid-cols-2 md:gap-x-10">{s.blocks.map((b) => <BlockView key={b.key} b={b} />)}</div>
      {tabs && <section className="mt-7 flex flex-col gap-3 rounded-2xl bg-mark p-4 text-ink md:flex-row md:items-center md:px-5"><span className="flex-1"><b className="text-[16px]">Kurz testen: {s.tab}</b><span className="block text-[14px]">{t.quiz.filter((q) => q.tab === k).length} Fragen{part?.done ? ` · zuletzt ${part.correct}/${part.total}` : ""}</span></span><Primary href={`/ueben/tipps/${id}/#g${k + 1}`}>Gruppe testen</Primary></section>}
      {t.warn && <section aria-label="Achtung" className="mt-7"><h2 className="mb-2 text-[17px] font-semibold">Achtung</h2><div className="grid gap-2.5 md:grid-cols-2">{t.warn.map((w) => <Rule key={w.de} l={w} />)}</div></section>}
      <div className="mt-7 flex flex-col gap-2.5 md:flex-row">{tabs && k + 1 < t.sections.length && <Secondary onClick={() => { go(k + 1); window.scrollTo(0, 0); }}>Weiter: {t.sections[k + 1].tab}</Secondary>}<Primary href={`/ueben/tipps/${id}/`}>{tabs ? "Alles testen" : "Quiz starten"} · {Math.min(10, t.quiz.length)} Fragen{all?.done ? ` · zuletzt ${all.correct}/${all.total}` : ""}</Primary></div>
      {t.credit && <p className="mt-6 text-[13px] text-mute">{t.credit}</p>}
    </>
  );
}

export function TippQuiz({ id }: { id: string }) {
  const t = TIPPS.find((x) => x.id === id)!; const finish = useStore((s) => s.finish);
  const [tab, setTab] = useState<number | undefined>(); const [qs, setQs] = useState<TQ[]>([]); const [k, setK] = useState(0); const [pick, setPick] = useState<string | null>(null); const [right, setRight] = useState(0); const [wrong, setWrong] = useState<TQ[]>([]); const [done, setDone] = useState(false);
  useEffect(() => { const n = Number(location.hash.slice(2)); if (t.sections.length > 1 && n >= 1 && n <= t.sections.length) setTab(n - 1); }, [t]); // eslint-disable-line react-hooks/set-state-in-effect
  const back = `/bibliothek/tipps/${id}/${tab === undefined ? "" : `#g${tab + 1}`}`, count = tab === undefined ? Math.min(10, t.quiz.length) : t.quiz.filter((q) => q.tab === tab).length;
  const sub = tab === undefined ? "" : `${t.sections[tab].tab} · `;
  const start = () => { setQs(tippQuiz(t, tab)); setK(0); setPick(null); setRight(0); setWrong([]); setDone(false); };
  if (!qs.length) return (
    <><FocusBar close={back} title={t.title} sub={`${sub}${count} Fragen`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">Kannst du es schon?</h1>
        <div><p className="text-[16px] text-ink-2">Wähle die richtige Antwort. Danach sagst du den ganzen Satz laut. So übst du auch für das Sprechen.</p><En>Choose the right answer, then say the whole sentence out loud. That also trains your speaking.</En></div>
        <div className="mt-auto"><Primary className="w-full" onClick={start}>Starten</Primary></div>
      </main></>
  );
  const full = (q: TQ) => q.q.includes("___") ? q.q.replace("___", q.answer) : q.q;
  if (done) return (
    <><FocusBar close={back} title={t.title} sub="Ergebnis" />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <div className="text-sm text-mute">Dein Ergebnis</div><h1 className="font-serif text-[44px] leading-none font-semibold">{right} von {qs.length}</h1>
        <p className="text-[16px]">{right === qs.length ? "Alles richtig. Das Muster sitzt." : right / qs.length >= 0.7 ? "Gut. Schau dir die Fehler an." : "Lies den Tipp noch einmal und versuche es dann erneut."}</p>
        {wrong.length > 0 && <section aria-labelledby="tw"><h2 id="tw" className="mb-1 text-[15px] font-semibold">Zum Wiederholen</h2><ul>{wrong.map((q) => <li key={q.q} className="border-t border-line py-2.5"><De as="p" text={full(q)} className="text-[16px]" /><p className="text-[14px] text-ink-2">{q.q.includes("___") ? "" : `${q.answer}. `}{q.why}</p></li>)}</ul></section>}
        <div className="mt-auto flex flex-col gap-2.5 pt-3"><Primary onClick={start}>Nochmal</Primary><Secondary href={back}>Zum Tipp</Secondary></div>
      </main></>
  );
  const q = qs[k], answered = pick !== null, [a, b] = q.q.split("___");
  const choose = (o: string) => { if (answered) return; setPick(o); if (o === q.answer) setRight((n) => n + 1); else setWrong((x) => [...x, q]); };
  const next = () => { if (k + 1 >= qs.length) { finish(`T-${id}${tab === undefined ? "" : `-${tab + 1}`}`, right, qs.length); setDone(true); } else { setK(k + 1); setPick(null); } };
  return (
    <><FocusBar close={back} title={t.title} sub={`${sub}Frage ${k + 1} von ${qs.length}`} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div>{q.en && <div className="text-sm text-mute" lang="en">{q.en}</div>}<p className="mt-1.5 font-serif text-[26px] leading-snug font-semibold" lang="de" translate="no">{b === undefined ? q.q : <>{a}<span className="border-b-2 border-ink">{answered ? q.answer : <><span className="sr-only">Lücke</span>{"\u00a0\u00a0\u00a0\u00a0\u00a0"}</>}</span>{b}</>}</p></div>
        <div role="radiogroup" aria-label="Antworten" className="flex flex-col gap-2.5" translate="no">
          {q.options.map((o) => { const st = !answered ? "border-line hover:border-ink" : o === q.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "border-line opacity-50";
            return <button key={o} role="radio" aria-checked={pick === o} onClick={() => choose(o)} lang="de" className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 text-left text-[18px] ${st}`}>{o}{answered && o === q.answer && <Icon name="check" size={18} />}</button>; })}
        </div>
        <div aria-live="polite">{answered && <div className="flex items-center gap-3 rounded-2xl bg-fog p-4"><div className="min-w-0 flex-1"><div className="text-[15px] font-semibold">{pick === q.answer ? "Richtig." : "Nicht ganz."}{b !== undefined && " Sag es jetzt laut."}</div><p className="mt-1 text-[15px]">{q.why}</p><En>{q.whyEn}</En></div><Say text={full(q).replace(/[„“]/g, "").replace(/ → .*/, "")} /></div>}</div>
        <div className="mt-auto pt-2"><Primary className="w-full" disabled={!answered} onClick={next}>{k + 1 >= qs.length ? "Ergebnis ansehen" : "Weiter"}</Primary></div>
      </main></>
  );
}
