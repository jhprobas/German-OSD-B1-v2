"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Item, LesenPart } from "@/lib/types";
import { useStore, useHydrated, attemptKey } from "@/lib/store";
import { De } from "@/components/Words";
import { Icon } from "@/components/Icon";
import { Bar, FocusBar, Primary, Secondary } from "@/components/ui";
import { useMarker } from "@/components/Marker";
import { En } from "@/components/En";

const LABEL: Record<string, string> = { R: "Richtig", F: "Falsch", J: "Ja", N: "Nein", "0": "Keine Anzeige (0)" };
const choices = (p: LesenPart, it: Item): { v: string; t: string }[] => {
  if (p.type === "rf") return [{ v: "R", t: "Richtig" }, { v: "F", t: "Falsch" }];
  if (p.type === "jn") return [{ v: "J", t: "Ja" }, { v: "N", t: "Nein" }];
  if (p.type === "match") return [...(p.ads || []).map((a) => ({ v: a[0], t: a[1] })), { v: "0", t: "Keine Anzeige passt" }];
  return (it.o || []).map((o, i) => ({ v: "abc"[i], t: o }));
};
const answerText = (p: LesenPart, it: Item, v?: string) => {
  if (!v) return "keine Antwort";
  if (p.type === "abc") return `${v}) ${(it.o || [])["abc".indexOf(v)] ?? ""}`;
  if (p.type === "match") return v === "0" ? LABEL["0"] : `${v}) ${(p.ads || []).find((a) => a[0] === v)?.[1] ?? ""}`;
  return LABEL[v] ?? v;
};

/** Paragraph with the evidence sentence marked once it is revealed. */
function Para({ text, marks }: { text: string; marks: string[] }) {
  const segs: { t: string; m: boolean }[] = [];
  let rest = text;
  while (rest) {
    let best = -1, hit = "";
    for (const m of marks) { const i = rest.indexOf(m); if (i > -1 && (best < 0 || i < best)) { best = i; hit = m; } }
    if (best < 0) { segs.push({ t: rest, m: false }); break; }
    if (best > 0) segs.push({ t: rest.slice(0, best), m: false });
    segs.push({ t: hit, m: true }); rest = rest.slice(best + hit.length);
  }
  return <p className="mb-4 text-[17px] leading-[1.65] md:text-[18px]">{segs.map((s, i) => (s.m ? <mark key={i} className="ev" data-ev><De text={s.t} /></mark> : <De key={i} text={s.t} />))}</p>;
}

export function LesenPractice({ setId, setName, part }: { setId: number; setName: string; part: LesenPart }) {
  const h = useHydrated();
  const key = attemptKey(setId, part.n);
  const attempt = useStore((s) => s.attempts[key]);
  const { answer, finish, resetAttempt, setSettings } = useStore();
  const area = useRef<HTMLDivElement>(null);
  const marker = useMarker(key, area);
  const instant = useStore((s) => !!s.settings.instant);
  const answers = useMemo(() => attempt?.answers || {}, [attempt]);
  const items = part.items;
  const [chosen, setIdx] = useState<number | null>(null);
  const [tab, setTab] = useState<"text" | "fragen">("fragen");
  const [left, setLeft] = useState(part.time * 60);
  const textRef = useRef<HTMLDivElement>(null);
  const qRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(t); }, []);

  const firstOpen = items.findIndex((x) => !answers[x.n]);
  const idx = chosen ?? (firstOpen < 0 ? 0 : firstOpen);
  const it = items[idx];
  const given = answers[it.n];
  const marks = useMemo(() => (instant ? items.filter((x) => answers[x.n] && x.ev).map((x) => x.ev as string) : []), [items, answers, instant]);
  const correct = items.filter((x) => answers[x.n] === x.a).length;
  const done = !!attempt?.done;

  // Pin the current question before saving, so the feedback stays on screen.
  const pick = (v: string) => { if (given && instant) return; if (chosen === null) setIdx(idx); answer(key, it.n, v); };
  const shown = instant && !!given;
  const open = items.filter((x) => !answers[x.n]).length;
  const submit = () => finish(key, correct, items.length);
  const showEvidence = () => {
    setTab("text");
    requestAnimationFrame(() => {
      const els = textRef.current?.querySelectorAll("[data-ev]");
      const target = Array.from(els || []).find((e) => it.ev && e.textContent?.includes(it.ev.slice(0, 20))) || els?.[els.length - 1];
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };
  const go = (i: number) => { setIdx(i); requestAnimationFrame(() => qRef.current?.focus()); };
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  const Text = (
    <div ref={textRef} data-zone="t" translate="no" className="mx-auto max-w-[640px]">
      <De as="p" text={part.intro} className="mb-5 text-sm leading-relaxed text-ink-2" />
      {part.type === "match" && (
        <div className="flex flex-col gap-3">
          {(part.ads || []).map(([l, t, b]) => (
            <article key={l} className="rounded-2xl border border-line p-4">
              <div className="flex items-baseline gap-2.5"><span className="font-serif text-xl font-semibold">{l}</span><De as="h3" text={t} className="font-semibold" /></div>
              <De as="p" text={b} className="mt-1 text-[15px] leading-relaxed text-ink-2" />
            </article>
          ))}
        </div>
      )}
      {part.type === "jn" && part.example && (
        <article className="rounded-2xl bg-fog p-4"><div className="text-xs font-semibold text-mute">Beispiel · {part.example.who} · Antwort: {LABEL[part.example.a] ?? part.example.a}</div><De as="p" text={part.example.q} className="mt-1 text-[16px] leading-relaxed" /></article>
      )}
      {part.texts.map((tx, i) => (
        <article key={i} className="mb-6">
          {tx.sub && <div className="text-[13px] text-mute">{tx.sub}</div>}
          <De as="h2" text={tx.head} className="mt-1 mb-4 font-serif text-[26px] leading-tight font-semibold md:text-[30px]" />
          {tx.body.map((b, j) => <Para key={j} text={b} marks={marks} />)}
        </article>
      ))}
    </div>
  );

  if (h && done) {
    const pct = Math.round((attempt.correct / attempt.total) * 100);
    return (
      <>
        <FocusBar close="/lernpfad/" title={`Lesen · Teil ${part.n} · Ergebnis`} sub={setName} />
        <main className="mx-auto w-full max-w-[720px] flex-1 px-5 py-6 md:py-10">
          <p className="mb-2 text-[15px] font-semibold">{pct >= 60 ? `Teil ${part.n} geschafft!` : `Teil ${part.n} abgegeben. Jeder Versuch zählt.`}</p>
          <div className="flex items-baseline gap-3"><span className="font-serif text-[72px] leading-[.9] font-semibold">{attempt.correct}</span><span className="text-lg text-ink-2">von {attempt.total} richtig</span></div>
          <div className="my-4"><Bar value={pct} pass={60} h={10} label={`${pct} %, bestanden ab 60 %`} /></div>
          <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${pct >= 60 ? "bg-mark" : "bg-fog"}`}><Icon name={pct >= 60 ? "check" : "x"} size={16} />{pct >= 60 ? `Geschafft · ${pct} %` : `Noch nicht · ${pct} %, Ziel 60 %`}</p>
          <div className="mt-5 rounded-2xl bg-fog px-4 py-3.5 text-[15px] leading-relaxed">
            {(() => { const wrong = attempt.total - attempt.correct, nxt = part.n < 5 ? `Teil ${part.n + 1}` : "Hören Teil 1";
              return <>{attempt.correct > 0 && <p><b>{pct >= 60 ? "Stark:" : "Gut:"}</b> {pct >= 80 ? "Du findest die Belege sicher." : pct >= 60 ? "Du liegst über der Bestehensgrenze." : `${attempt.correct} ${attempt.correct === 1 ? "Antwort ist" : "Antworten sind"} schon richtig.`}</p>}
                {wrong > 0 && <p><b>Üben:</b> Lies bei den {wrong} falschen oder offenen Fragen den gelben Beleg und vergleiche ihn genau mit der Aussage.</p>}
                <p><b>Nächster Schritt:</b> {pct >= 60 ? nxt : "diesen Teil morgen noch einmal"}{wrong > 0 ? `, dann ${wrong} Fehler im Fehlerheft.` : "."}</p></>; })()}
          </div>
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {items.map((x) => { const ok = answers[x.n] === x.a; return (
              <li key={x.n} className="flex gap-3 py-3">
                <span className={`mt-0.5 flex size-7 flex-none items-center justify-center rounded-full text-xs font-semibold ${ok ? "bg-ink text-paper" : "border border-bad text-bad"}`}>{x.n}</span>
                <div className="min-w-0 text-[15px]"><De text={x.who ? `${x.who}: ${x.q}` : x.q} className="line-clamp-3" />
                  <div className="mt-1 text-sm text-ink-2">{ok ? <>Deine Antwort stimmt: {answerText(part, x, x.a)}</> : <>Deine Antwort: {answerText(part, x, answers[x.n])} · Richtig: <b>{answerText(part, x, x.a)}</b></>}</div>
                  {!ok && x.ev && <div className="mt-1 text-sm"><span className="text-mute">Warum: </span><mark className="ev">{x.ev}</mark></div>}
                </div>
              </li>); })}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Secondary onClick={() => { resetAttempt(key); setIdx(0); }}>Nochmal üben</Secondary>
            {part.n < 5 && <Primary href={`/ueben/lesen/${setId}/${part.n + 1}/`}>Weiter mit Teil {part.n + 1}</Primary>}
            <Secondary href="/lernpfad/">Zum Lernpfad</Secondary>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <FocusBar close="/lernpfad/" title={`Lesen · Teil ${part.n} · ${part.title.split(" · ")[0]}`} sub={`${setName} · ${instant ? "Übung" : "Prüfungsmodus"} · ${items.length - open} von ${items.length} beantwortet`}
        right={<>{marker.button}<span className={`font-serif text-[22px] font-semibold tabular-nums ${left === 0 ? "text-bad" : ""}`} aria-label={`Noch ${mm} Minuten ${ss} Sekunden`}>{mm}:{ss}</span></>} />
      {marker.bar}
      <div role="tablist" aria-label="Ansicht" className="mx-4 mt-3 grid grid-cols-2 rounded-xl bg-fog p-1 md:hidden">
        {(["text", "fragen"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-10 rounded-[9px] text-[15px] ${tab === t ? "bg-paper font-semibold shadow-sm" : "text-mute"}`}>{t === "text" ? (part.type === "match" ? "Anzeigen" : "Text") : "Fragen"}</button>)}
      </div>
      <div ref={area} className={`${marker.className} flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[55fr_45fr]`}>
        <section aria-label="Text" tabIndex={0} className={`${tab === "text" ? "block" : "hidden"} overflow-y-auto px-5 py-5 md:block md:max-h-[calc(100dvh-60px)] md:border-r md:border-line md:px-14 md:py-10`}>{Text}</section>
        <section aria-label="Fragen" tabIndex={-1} className={`${tab === "fragen" ? "flex" : "hidden"} flex-1 flex-col gap-4 bg-[color-mix(in_srgb,var(--fog)_35%,var(--paper))] px-5 py-5 md:flex md:max-h-[calc(100dvh-60px)] md:overflow-y-auto md:px-12 md:py-10`}>
          <nav aria-label="Fragen" className="flex flex-wrap gap-2">
            {items.map((x, i) => { const a = answers[x.n]; const st = !a ? "" : !instant ? "bg-ink-2 text-paper border-ink-2" : a === x.a ? "bg-ink text-paper border-ink" : "border-bad text-bad";
              return <button key={x.n} onClick={() => go(i)} aria-current={i === idx ? "step" : undefined} aria-label={`Frage ${x.n}${a ? (!instant ? ", beantwortet" : a === x.a ? ", richtig" : ", falsch") : ""}`}
                className={`flex size-[34px] items-center justify-center rounded-full border-[1.5px] text-xs font-semibold ${st || (i === idx ? "border-ink" : "border-line text-mute")} ${i === idx ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""}`}>{x.n}</button>; })}
          </nav>
          {part.type === "jn" && <p className="text-sm text-ink-2">Ist die Person dafür (Ja) oder dagegen (Nein)?</p>}
          {part.texts.length > 1 && it.t != null && part.texts[it.t] && <p className="text-[13px] text-mute">Zu Text {it.t + 1}: {part.texts[it.t].head}</p>}
          <div data-zone={`q${it.n}`} className="flex flex-col gap-4">
          <h2 ref={qRef} tabIndex={-1} translate="no" className="text-[19px] leading-snug font-semibold md:text-[21px]">
            <span className="mr-1.5 text-mute">{it.n}.</span>{it.who && <span className="block text-sm font-medium text-mute">{it.who}</span>}<De text={it.q} />
          </h2>
          <fieldset translate="no" className={`grid gap-2.5 ${part.type === "match" ? "grid-cols-1" : ""}`} aria-label="Antworten">
            {choices(part, it).map((c) => {
              const sel = given === c.v, right = shown && c.v === it.a, wrong = shown && sel && given !== it.a;
              return (
                <label key={c.v} className={`flex min-h-[56px] cursor-pointer items-center gap-3.5 rounded-[14px] border-[1.5px] px-4 py-2.5 text-[15px] leading-snug md:text-base ${right ? "border-ok bg-card" : wrong ? "border-bad bg-card" : sel ? "border-ink bg-fog" : "border-line bg-card hover:border-ink"} ${given && !sel && !right ? "opacity-60" : ""}`}>
                  <input type="radio" name={`q${it.n}`} value={c.v} checked={sel} disabled={shown} onChange={() => pick(c.v)} className="size-5 flex-none accent-[var(--ink)]" />
                  {part.type !== "rf" && part.type !== "jn" && <b className="w-4 flex-none">{c.v}</b>}
                  <span className="min-w-0 flex-1">{part.type === "abc" ? <De text={c.t} /> : c.t}</span>
                  {right && <Icon name="check" size={18} className="flex-none text-ok" />}{wrong && <Icon name="x" size={18} className="flex-none text-bad" />}
                </label>);
            })}
          </fieldset>
          </div>
          <div role="status" aria-label="Rückmeldung">
            {!instant && <p className="text-sm text-ink-2">Du kannst jede Antwort bis zur Abgabe ändern. Die Lösung siehst du danach.<En>You can change any answer until you hand in. You see the solution afterwards.</En></p>}
            {shown && (
              <div className="flex flex-col gap-1 rounded-[14px] bg-fog px-4 py-3.5">
                <div className={`flex items-center gap-2 font-semibold ${given === it.a ? "text-ok" : "text-bad"}`}><Icon name={given === it.a ? "check" : "x"} size={18} />{given === it.a ? "Richtig" : `Falsch · richtig ist ${answerText(part, it, it.a)}`}</div>
                {it.ev ? <><p className="text-sm text-ink-2">Der Beleg ist im Text gelb markiert.</p><button onClick={showEvidence} className="self-start text-sm font-semibold underline underline-offset-4">Im Text zeigen</button></> : <p className="text-sm text-ink-2">Lies die Stelle im Text noch einmal genau.</p>}
              </div>
            )}
          </div>
          <div className="sticky bottom-0 mt-auto flex gap-2.5 bg-inherit pt-2 pb-[max(12px,env(safe-area-inset-bottom))]">
            <Secondary onClick={() => go(Math.max(0, idx - 1))} disabled={idx === 0}>Zurück</Secondary>
            {idx < items.length - 1 ? <Primary className="flex-1" onClick={() => go(idx + 1)}>Weiter</Primary>
              : <Primary className="flex-1" onClick={submit}>Abgeben</Primary>}
          </div>
          {open > 0 && idx < items.length - 1 && <button onClick={submit} className="-mt-2 min-h-11 self-center text-sm font-semibold underline underline-offset-4">Jetzt abgeben ({open} offen)</button>}
          <label className="flex min-h-11 items-center gap-3 border-t border-line pt-2 text-sm text-ink-2"><input type="checkbox" checked={instant} onChange={(e) => setSettings({ instant: e.target.checked })} className="size-5 accent-[var(--ink)]" />Lösung sofort zeigen (Übung)</label>
        </section>
      </div>
    </>
  );
}
