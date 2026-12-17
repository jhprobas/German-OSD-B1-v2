"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SprechenData } from "@/lib/types";
import { useStore } from "@/lib/store";
import { speak } from "@/lib/speech";
import { De } from "@/components/Words";
import { En } from "@/components/En";
import { Icon } from "@/components/Icon";
import { FocusBar, Primary, Secondary } from "@/components/ui";

const clock = () => Date.now();
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

function PhraseList({ list }: { list: [string, string][] }) {
  const settings = useStore((s) => s.settings);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {list.map(([de, en]) => (
        <li key={de} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1"><De as="p" text={de} className="text-[16px] leading-snug" />{en && settings.showEn && <p lang="en" className="text-[13px] text-mute">{en}</p>}</div>
          <button aria-label={`${de} anhören`} onClick={() => speak(de, settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line hover:bg-fog"><Icon name="speaker" size={17} /></button>
        </li>
      ))}
    </ul>
  );
}

/** Countdown that only guides: it never locks anything. */
function Countdown({ label, secs }: { label: string; secs: number }) {
  const [t0, setT0] = useState<number | null>(null); const [left, setLeft] = useState(secs);
  useEffect(() => {
    if (t0 == null) return;
    const i = setInterval(() => { const l = secs - Math.floor((clock() - t0) / 1000); setLeft(l); if (l <= 0) { clearInterval(i); setT0(null); } }, 1000);
    return () => clearInterval(i);
  }, [t0, secs]);
  const run = t0 != null;
  return <button onClick={() => { if (run) { setT0(null); setLeft(secs); } else { setLeft(secs); setT0(clock()); } }} aria-pressed={run} className={`min-h-11 rounded-full border px-4 text-sm font-semibold tabular-nums ${run ? "border-ink bg-mark" : "border-line bg-card"}`}>{run ? `${label} ${mmss(left)} · Stopp` : left <= 0 ? "Zeit um" : `${label} ${mmss(secs)}`}</button>;
}

/* ---------- Teil 1: plan something together with a practice partner ---------- */
export function SprechenPlan({ n, data, nextHref }: { n: number; data: SprechenData; nextHref: string }) {
  const router = useRouter(); const settings = useStore((s) => s.settings); const finish = useStore((s) => s.finish);
  const P = data.t1[n - 1];
  const [step, setStep] = useState(0); const [chat, setChat] = useState<{ me: boolean; t: string }[]>([]); const [plan, setPlan] = useState<string[]>([]);
  const cur = P.script[step]; const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" }); }, [chat.length]);
  const pick = (o: [string, string, string]) => {
    setChat((c) => [...c, { me: false, t: cur.p }, { me: true, t: o[1] }]); setPlan((p) => [...p, o[2]]); speak(o[1], settings);
    if (step === P.script.length - 1) finish(`P-1-${n}`, P.script.length, P.script.length);
    setStep(step + 1);
  };
  const restart = () => { setStep(0); setChat([]); setPlan([]); };
  return (
    <>
      <FocusBar close="/lernpfad/" title="Sprechen Teil 1 · Gemeinsam planen" sub={`Aufgabe ${n} von ${data.t1.length}${P.src ? ` · ${P.src}` : ""}`} />
      <main className="mx-auto grid w-full max-w-[1100px] flex-1 grid-cols-[minmax(0,1fr)] gap-5 px-5 py-5 md:grid-cols-[5fr_7fr] md:gap-8 md:py-8">
        <section aria-labelledby="t" className="flex flex-col gap-3.5 md:sticky md:top-[84px] md:self-start">
          <label className="text-[13px] text-mute" htmlFor="pick">Aufgabe wählen</label>
          <select id="pick" value={n} onChange={(e) => router.push(`/ueben/sprechen/1/${e.target.value}/`)} className="min-h-11 rounded-xl border border-line bg-card px-3 text-[15px]">
            {data.t1.map((t, i) => <option key={i} value={i + 1}>{i + 1}. {t.title}</option>)}
          </select>
          <h1 id="t" className="font-serif text-[28px] leading-tight font-semibold">{P.title}</h1>
          <De as="p" text={P.task} className="text-[16px] leading-relaxed text-ink-2" />
          <ol className="grid grid-cols-2 gap-2">
            {P.script.map((s, i) => <li key={i} className={`rounded-xl border p-2.5 ${i === step ? "border-ink bg-mark" : plan[i] ? "border-ink" : "border-line"}`}><div className="text-xs text-mute">{s.q}</div><div className="text-[14px] font-semibold">{plan[i] || "…"}</div></li>)}
          </ol>
        </section>
        <section aria-labelledby="g" className="flex flex-col gap-3">
          <h2 id="g" className="text-[17px] font-semibold">Gespräch mit Übungspartner</h2>
          <p className="text-[14px] text-ink-2">Der Partner spricht. Wähle eine Antwort und sage sie laut.</p><En>The partner speaks. Choose a reply and say it out loud.</En>
          <div className="flex flex-col gap-2" aria-live="polite">
            {chat.map((m, i) => <div key={i} className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[16px] ${m.me ? "self-end bg-ink text-paper" : "bg-fog"}`}><span className="block text-[11px] opacity-70">{m.me ? "Du" : "Partner"}</span><De text={m.t} /></div>)}
            {cur && <div className="max-w-[88%] rounded-2xl bg-fog px-3.5 py-2.5 text-[16px] ring-2 ring-ink"><span className="block text-[11px] text-mute">Partner</span><De text={cur.p} /></div>}
            <div ref={end} />
          </div>
          {cur ? (
            <>
              <Secondary onClick={() => speak(cur.p, settings)} className="self-start"><Icon name="speaker" size={17} />Partner hören</Secondary>
              <div className="flex flex-col gap-2.5">
                {cur.o.map((o, i) => <button key={i} onClick={() => pick(o)} className="rounded-2xl border-[1.5px] border-line p-3.5 text-left hover:border-ink"><span className="block text-xs font-semibold text-mute">{o[0]}</span><span className="text-[17px]">{o[1]}</span></button>)}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border-[1.5px] border-ink p-4"><h3 className="text-[17px] font-semibold">Plan fertig.</h3><p className="mt-1 text-[15px]">Im Test zählt: Vorschläge machen, auf den Partner reagieren und gemeinsam entscheiden.</p><En>In the exam it counts: make suggestions, react to your partner, and decide together.</En>
              <div className="mt-3 flex flex-col gap-2.5 md:flex-row"><Secondary onClick={restart} className="md:flex-1">Nochmal üben</Secondary><Primary href={nextHref} className="md:flex-1">Nächste Aufgabe</Primary></div></div>
          )}
          <details className="mt-2 rounded-2xl border border-line p-3"><summary className="min-h-11 cursor-pointer py-2 text-[15px] font-semibold">Redemittel</summary><PhraseList list={data.phrases} /></details>
        </section>
      </main>
    </>
  );
}

/* ---------- Teil 2: present a topic on five slides ---------- */
const SLIDE_NAMES = ["Thema", "Erfahrung", "Heimat", "Pro/Contra", "Schluss"];
export function SprechenPresent({ n, data, nextHref }: { n: number; data: SprechenData; nextHref: string }) {
  const router = useRouter(); const { answer, finish } = useStore();
  const topics = [...data.t2.topics.map((t) => t.t), ...data.t2.more];
  const topic = topics[n - 1], src = data.t2.topics[n - 1]?.src ?? "Übungsthema";
  const key = `P-2-${n}`;
  const [i, setI] = useState(0); const [notes, setNotes] = useState<Record<number, string>>({}); const [loaded, setLoaded] = useState(false); const [done, setDone] = useState(false);
  useEffect(() => {
    const a = useStore.getState().attempts[key];
    const t = setTimeout(() => { if (a) setNotes(Object.fromEntries(Object.entries(a.answers).map(([k, v]) => [Number(k), v]))); setLoaded(true); }, 0);
    return () => clearTimeout(t);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => { for (const [k, v] of Object.entries(notes)) if ((useStore.getState().attempts[key]?.answers[Number(k)] || "") !== v) answer(key, Number(k), v); }, 700);
    return () => clearTimeout(t);
  }, [notes, loaded, key, answer]);
  const sl = data.t2.slides[i]; const filled = Object.values(notes).filter((v) => v.trim()).length;
  return (
    <>
      <FocusBar close="/lernpfad/" title="Sprechen Teil 2 · Präsentation" sub={`Thema ${n} von ${topics.length}`} />
      <main className="mx-auto flex w-full max-w-[860px] flex-1 flex-col gap-4 px-5 py-5 md:py-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <select aria-label="Thema wählen" value={n} onChange={(e) => router.push(`/ueben/sprechen/2/${e.target.value}/`)} className="min-h-11 min-w-0 max-w-full flex-1 rounded-xl border border-line bg-card px-3 text-[15px]">
            {topics.map((t, k) => <option key={k} value={k + 1}>{k + 1}. {t}</option>)}
          </select>
          <Countdown label="Vorbereitung" secs={900} /><Countdown label="Präsentation" secs={180} />
        </div>
        <h1 className="font-serif text-[30px] leading-tight font-semibold md:text-[38px]"><De text={topic} /></h1>
        <p className="-mt-2 text-sm text-mute">{src}</p>
        <div role="tablist" aria-label="Folien" className="grid grid-cols-5 gap-1.5">
          {SLIDE_NAMES.map((s, k) => <button key={s} role="tab" aria-selected={i === k} onClick={() => setI(k)} className={`min-h-12 rounded-xl border px-1 text-[12px] leading-tight md:text-[14px] ${i === k ? "border-ink bg-mark font-semibold" : notes[k]?.trim() ? "border-ink" : "border-line"}`}><b className="block font-serif text-base">{k + 1}</b>{s}</button>)}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <section aria-label={`Folie ${i + 1}`} className="flex flex-col gap-3">
            <div className="rounded-2xl bg-fog p-5 text-center"><div className="text-xs text-mute">Folie {i + 1}</div><h2 className="mt-1 font-serif text-[26px] leading-tight font-semibold">{sl[0]}</h2><De as="p" text={sl[1]} className="mt-2 text-[15px] text-ink-2" /></div>
            <label htmlFor="notes" className="text-[15px] font-semibold">Meine Stichpunkte für Folie {i + 1}</label>
            <textarea id="notes" lang="de" value={notes[i] || ""} onChange={(e) => setNotes({ ...notes, [i]: e.target.value })} placeholder="Stichpunkte, keine ganzen Sätze" className="min-h-[140px] rounded-2xl border-[1.5px] border-line bg-card p-3.5 text-[16px] outline-none focus:border-ink" />
            <p className="text-[13px] text-ink-2">Im Test: mindestens zwei Sätze pro Folie, frei sprechen, nicht ablesen.</p><En>In the exam: at least two sentences per slide, speak freely, don&apos;t read.</En>
          </section>
          <section aria-label="Redemittel"><h2 className="mb-1 text-[15px] font-semibold">Redemittel für Folie {i + 1}</h2><PhraseList list={sl[2].map((p) => [p.replace("{T}", topic), ""] as [string, string])} /></section>
        </div>
        <div className="mt-auto flex flex-col gap-2.5 pt-2 md:flex-row">
          {i > 0 && <Secondary onClick={() => setI(i - 1)} className="md:flex-1">Folie {i}</Secondary>}
          {i < 4 ? <Primary onClick={() => setI(i + 1)} className="md:flex-1">Weiter zu Folie {i + 2}</Primary>
            : done ? <Primary href={nextHref} className="md:flex-1">Nächstes Thema</Primary>
            : <Primary onClick={() => { finish(key, filled, 5); setDone(true); }} className="md:flex-1">Präsentation fertig geübt</Primary>}
        </div>
        {done && <p role="status" className="text-center text-[15px] font-semibold">Gespeichert. Gut gemacht!</p>}
      </main>
    </>
  );
}

/* ---------- Teil 3: react to the partner's presentation ---------- */
export function SprechenReact({ data }: { data: SprechenData }) {
  const { attempts, answer, finish } = useStore(); const key = "P-3-1";
  const ticks = attempts[key]?.answers ?? {}; const done = !!attempts[key]?.done;
  const toggle = (i: number) => { const v = ticks[i] === "1" ? "0" : "1"; answer(key, i, v); };
  const all = data.t3.every((_, i) => ticks[i] === "1");
  return (
    <>
      <FocusBar close="/lernpfad/" title="Sprechen Teil 3 · Reagieren und Fragen" sub="ca. 2 Minuten" />
      <main className="mx-auto flex w-full max-w-[760px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <div className="rounded-2xl bg-fog p-4">
          <h2 className="text-[15px] font-semibold">So läuft es im Test</h2>
          <De as="p" text="Nach Ihrer Präsentation fragen Partner und Prüfer. Nach der Präsentation des Partners geben Sie eine Rückmeldung und stellen eine Frage. Bereiten Sie die Frage schon vor, während der Partner spricht." className="mt-1.5 text-[16px] leading-relaxed" />
          <En>After your talk, partner and examiner ask questions. After your partner&apos;s talk, you give feedback and ask a question. Prepare it while your partner speaks.</En>
        </div>
        <h1 className="sr-only">Reagieren und Fragen</h1>
        {data.t3.map(([k, title, hint, list], i) => (
          <section key={k} aria-labelledby={`b-${k}`}>
            <div className="mb-1 flex items-baseline gap-2.5"><span className="font-serif text-[22px] font-semibold">{k}</span><h2 id={`b-${k}`} className="text-[17px] font-semibold">{title}</h2></div>
            <p className="mb-2 text-[14px] text-mute">{hint}</p>
            <PhraseList list={list.map((p) => [p, ""] as [string, string])} />
            <label className="mt-1.5 flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" checked={ticks[i] === "1"} onChange={() => toggle(i)} className="size-5 accent-ink" />Laut gesprochen</label>
          </section>
        ))}
        <Primary disabled={!all} onClick={() => finish(key, 3, 3)}>{done ? "Gespeichert · nochmal bestätigen" : "Teil 3 geübt"}</Primary>
      </main>
    </>
  );
}

/* ---------- Generalprobe: all three parts with a real partner ---------- */
export function SprechenProbe({ data }: { data: SprechenData }) {
  const { attempts, answer, finish } = useStore(); const key = "P-4-1";
  const ticks = attempts[key]?.answers ?? {}; const done = !!attempts[key]?.done;
  const rows = [
    { t: "Teil 1 · Gemeinsam planen", s: `${data.t1[0].title} · ca. 3 Min.`, href: "/ueben/sprechen/1/1/" },
    { t: "Teil 2 · Präsentation", s: `${data.t2.topics[0].t} · 3 Min. nach 15 Min. Vorbereitung`, href: "/ueben/sprechen/2/1/" },
    { t: "Teil 3 · Reagieren und Fragen", s: "Rückmeldung und eine Frage · ca. 2 Min.", href: "/ueben/sprechen/3/" },
  ];
  const all = rows.every((_, i) => ticks[i] === "1");
  return (
    <>
      <FocusBar close="/lernpfad/" title="Sprechen · Generalprobe" sub="mit Lehrer/in oder Lernpartner" />
      <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-5 px-5 py-6 md:py-10">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">Einmal wie in der Prüfung</h1>
        <p className="text-[16px] text-ink-2">Die App kann dein Sprechen nicht bewerten. Mache diese Probe mit einer echten Person und stoppe die Zeit. Bitte sie, auf Aussprache, Flüssigkeit und die Aufgabe zu achten.</p>
        <En>The app can&apos;t judge your speaking. Do this run-through with a real person and time it. Ask them to listen for pronunciation, fluency and whether you answered the task.</En>
        <ol className="flex flex-col gap-3">
          {rows.map((r, i) => (
            <li key={r.t} className="rounded-2xl border border-line p-4">
              <div className="font-semibold">{r.t}</div><div className="text-[14px] text-mute">{r.s}</div>
              <div className="mt-2 flex flex-wrap items-center gap-4"><a href={r.href} className="min-h-11 py-2.5 text-[15px] font-semibold underline underline-offset-4">Aufgabe öffnen</a>
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]"><input type="checkbox" checked={ticks[i] === "1"} onChange={() => answer(key, i, ticks[i] === "1" ? "0" : "1")} className="size-5 accent-ink" />Mit Partner gesprochen</label></div>
            </li>
          ))}
        </ol>
        <Primary disabled={!all} onClick={() => finish(key, 3, 3)}>{done ? "Geschafft · gespeichert" : "Generalprobe abschließen"}</Primary>
      </main>
    </>
  );
}
