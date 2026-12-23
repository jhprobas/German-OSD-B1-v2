"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { HItem, HoerenPart } from "@/lib/types";
import { useStore, useHydrated, hoerKey } from "@/lib/store";
import { HoerPlayer } from "@/lib/hoerplayer";
import { speak } from "@/lib/speech";
import { De } from "@/components/Words";
import { En, Bi } from "@/components/En";
import { useMarker } from "@/components/Marker";
import { Icon } from "@/components/Icon";
import { Bar, FocusBar, Primary, Secondary } from "@/components/ui";

const SECS: Record<string, number> = { "audio/h1.mp3": 647, "audio/h2.mp3": 263, "audio/h3.mp3": 306, "audio/h4.mp3": 1015 };
const fmt = (t: number) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "–:–");
const EN_PLAYS = (p: string) => (/zweimal/.test(p) ? "Every text plays twice." : "You hear the text once.");

const choices = (p: HoerenPart, it: HItem): { v: string; t: string; letter: boolean }[] => {
  if (it.type === "rf") return [{ v: "R", t: "Richtig", letter: false }, { v: "F", t: "Falsch", letter: false }];
  if (it.type === "who") return (p.who || []).map((w, i) => ({ v: "abc"[i], t: w, letter: true }));
  return (it.o || []).map((o, i) => ({ v: "abc"[i], t: o, letter: true }));
};
const answerText = (p: HoerenPart, it: HItem, v?: string) => {
  if (!v) return "–";
  const c = choices(p, it).find((x) => x.v === v);
  return c ? (c.letter ? `${v}) ${c.t}` : c.t) : v;
};

function PlayerCard({ player, canSeek, label }: { player: HoerPlayer; canSeek: boolean; label: string }) {
  const s = useSyncExternalStore(player.subscribe, player.getSnapshot, player.getSnapshot);
  const pct = s.dur > 0 ? Math.min(100, (s.t / s.dur) * 100) : 0;
  return (
    <section aria-label="Audio" className="flex flex-col gap-3.5 rounded-[20px] bg-ink p-4 text-paper md:p-6">
      <div className="flex justify-between text-[13px] opacity-85"><span>{label}</span><span className="tabular-nums" aria-label={`${fmt(s.t)} von ${fmt(s.dur)}`}>{fmt(s.t)} / {fmt(s.dur)}</span></div>
      <div className="h-2 rounded-full bg-paper/25" role="progressbar" aria-label="Fortschritt der Aufnahme" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><div className="h-2 rounded-full bg-paper" style={{ width: `${pct}%` }} /></div>
      <div className="flex items-center gap-3">
        <button onClick={() => player.toggle()} aria-label={s.playing ? "Pause" : s.ended ? "Noch einmal abspielen" : "Abspielen"} className="flex size-14 flex-none items-center justify-center rounded-full bg-mark text-ink md:size-16">
          <Icon name={s.playing ? "pause" : "play"} size={24} />
        </button>
        {canSeek ? (
          <div className="flex flex-1 items-center gap-2">
            <button onClick={() => player.seek(-10)} className="flex min-h-11 items-center gap-1.5 rounded-full border border-paper/40 px-3.5 text-sm font-semibold"><Icon name="back10" size={16} />10 s</button>
            <button onClick={() => player.setRate(s.rate === 1 ? 0.85 : 1)} aria-pressed={s.rate !== 1} aria-label="Langsamer abspielen" className={`min-h-11 rounded-full border px-3.5 text-sm font-semibold ${s.rate !== 1 ? "border-mark bg-mark text-ink" : "border-paper/40"}`}>{s.rate === 1 ? "1×" : "0,85×"}</button>
          </div>
        ) : (
          <p className="flex-1 text-[13px] leading-snug opacity-85">{s.playing ? "Läuft. Im Prüfungsmodus kein Zurückspulen, wie in der echten Prüfung." : s.ended ? "Fertig. Antworte jetzt und tippe auf Auswerten." : "Tippe auf Abspielen, wenn du bereit bist."}<En className="text-xs text-paper opacity-80">{s.playing ? "Playing. No rewind in exam mode, like the real exam." : s.ended ? "Done. Finish your answers and tap Auswerten." : "Tap play when you are ready."}</En></p>
        )}
      </div>
      <div role="status" aria-live="polite" className="sr-only">{s.playing ? "Wiedergabe läuft" : s.ended ? "Wiedergabe beendet" : ""}</div>
      {s.error && <p role="alert" className="rounded-xl bg-paper/15 px-3 py-2 text-sm">{s.error}</p>}
    </section>
  );
}

function Question({ part, it, given, onPick, show }: { part: HoerenPart; it: HItem; given?: string; onPick?: (v: string) => void; show?: boolean }) {
  const cs = choices(part, it);
  return (
    <fieldset data-zone={`q${it.n}`} translate="no" className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-[18px] leading-snug font-semibold md:text-[20px]"><span className="mr-1.5 text-mute">{it.n}.</span><De text={it.q} /></legend>
      <div className={it.type === "rf" ? "grid grid-cols-2 gap-2.5" : "flex flex-col gap-2.5"}>
        {cs.map((c) => {
          const sel = given === c.v, right = show && c.v === it.a, wrong = show && sel && c.v !== it.a;
          return (
            <label key={c.v} className={`flex min-h-[54px] cursor-pointer items-center gap-3.5 rounded-[14px] border-[1.5px] px-4 py-2 text-[15px] leading-snug md:text-base ${it.type === "rf" ? "justify-center font-semibold" : ""} ${right ? "border-ok bg-card" : wrong ? "border-bad bg-card" : sel ? "border-ink bg-fog" : "border-line bg-card hover:border-ink"}`}>
              <input type="radio" name={`h${it.n}`} value={c.v} checked={sel} disabled={show} onChange={() => onPick?.(c.v)} className={it.type === "rf" ? "sr-only" : "size-5 flex-none accent-[var(--ink)]"} />
              {c.letter && <b className="w-4 flex-none">{c.v}</b>}
              <span className="min-w-0">{it.type === "rf" ? c.t : <De text={c.t} />}</span>
              {right && <Icon name="check" size={18} className="ml-auto flex-none text-ok" />}{wrong && <Icon name="x" size={18} className="ml-auto flex-none text-bad" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const speaker = (line: string) => { const m = line.match(/^([^:.!?]{2,24}):\s+([\s\S]*)$/); return m ? { who: m[1], text: m[2] } : { who: "", text: line }; };

export function HoerenPractice({ setId, setName, part }: { setId: number; setName: string; part: HoerenPart }) {
  const h = useHydrated();
  const key = hoerKey(setId, part.n);
  const attempt = useStore((s) => s.attempts[key]);
  const area = useRef<HTMLDivElement>(null);
  const marker = useMarker(key, area);
  const voice = useStore((s) => s.settings.voice);
  const settings = useStore((s) => s.settings);
  const { answer, finish, resetAttempt } = useStore();
  const answers = useMemo(() => attempt?.answers || {}, [attempt]);
  const [phase, setPhase] = useState<"start" | "play">("start");
  const [mode, setMode] = useState<"pruefung" | "ueben">("pruefung");
  const [reading, setReading] = useState(false);
  const [player] = useState(() => new HoerPlayer(part, "", voice));
  useEffect(() => () => player.destroy(), [player]);

  const items = part.items;
  const done = !!attempt?.done;
  const correct = items.filter((x) => answers[x.n] === x.a).length;
  const open = items.filter((x) => !answers[x.n]).length;
  const mins = Math.max(1, Math.round((part.audio ? SECS[part.audio] ?? 0 : player.getSnapshot().dur) / 60));
  const title = `Hören · Teil ${part.n}`;
  const next = part.n < 4 ? `/ueben/hoeren/${setId}/${part.n + 1}/` : `/pruefungen/${setId}/`;

  if (h && done) {
    const pct = Math.round((attempt.correct / attempt.total) * 100);
    return (
      <>
        <FocusBar close={`/pruefungen/${setId}/`} title={`${title} · Ergebnis`} sub={setName} />
        <main className="mx-auto w-full max-w-[720px] flex-1 px-5 py-6 md:py-10">
          <p className="mb-2 text-[15px] font-semibold">{attempt.correct / attempt.total >= 0.6 ? `Teil ${part.n} geschafft!` : `Teil ${part.n} abgegeben. Jeder Versuch zählt.`}</p>
          <div className="flex items-baseline gap-3"><span className="font-serif text-[72px] leading-[.9] font-semibold">{attempt.correct}</span><span className="text-lg text-ink-2">von {attempt.total} richtig<En>{attempt.correct} of {attempt.total} correct</En></span></div>
          <div className="my-4"><Bar value={pct} pass={60} h={10} label={`${pct} %, bestanden ab 60 %`} /></div>
          <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${pct >= 60 ? "bg-mark" : "bg-fog"}`}><Icon name={pct >= 60 ? "check" : "x"} size={16} />{pct >= 60 ? `Geschafft · ${pct} %` : `Noch nicht · ${pct} %, Ziel 60 %`}</p>
          <button onClick={() => setReading((r) => !r)} aria-expanded={reading} className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-2xl border border-line px-4 text-left">
            <span className="flex size-10 flex-none items-center justify-center rounded-full bg-mark"><Icon name="play" size={16} /></span>
            <span className="flex-1 text-[15px] leading-tight font-semibold">Text mitlesen und hören<En className="text-xs">Read along and listen</En></span>
            <Icon name="chev" size={18} className={reading ? "rotate-90" : ""} />
          </button>
          {reading && (
            <div className="mt-3 flex flex-col gap-4">
              <PlayerCard player={player} canSeek label={part.title} />
              <article aria-label="Hörtext" className="rounded-2xl bg-fog p-4 md:p-5">
                {part.transcript.map((l, i) => { const sp = speaker(l); return <div key={i} className="mb-3 last:mb-0 text-[16px] leading-relaxed">{sp.who && <b className="mr-1.5">{sp.who}:</b>}<De text={sp.text} /></div>; })}
              </article>
            </div>
          )}
          <ol className="mt-6 divide-y divide-line border-y border-line">
            {items.map((x) => { const ok = answers[x.n] === x.a; return (
              <li key={x.n} className="flex gap-3 py-3">
                <span className={`mt-0.5 flex size-7 flex-none items-center justify-center rounded-full text-xs font-semibold ${ok ? "bg-ink text-paper" : "border border-bad text-bad"}`}>{x.n}</span>
                <div className="min-w-0 text-[15px]">{x.g && <span className="text-xs text-mute">{x.g} · </span>}<De text={x.q} />
                  <div className="mt-1 text-sm text-ink-2">{ok ? <>Richtig: {answerText(part, x, x.a)}</> : <>Deine Antwort: {answerText(part, x, answers[x.n])} · Richtig: <b>{answerText(part, x, x.a)}</b></>}</div>
                </div>
              </li>); })}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Secondary onClick={() => { resetAttempt(key); player.restart(); setReading(false); setPhase("start"); }}>Nochmal üben</Secondary>
            <Primary href={next}>{part.n < 4 ? `Weiter mit Teil ${part.n + 1}` : "Zurück zum Satz"}</Primary>
          </div>
        </main>
      </>
    );
  }

  if (phase === "start") {
    return (
      <>
        <FocusBar close={`/pruefungen/${setId}/`} title={`Hören · Satz ${setId}`} sub={setName} />
        <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-5 pt-5 pb-8 md:pt-10">
          <h1 className="font-serif text-[32px] leading-[1.1] font-semibold md:text-[38px]">Teil {part.n} · {part.title}</h1>
          <section className="flex flex-col gap-3 rounded-[18px] bg-fog p-4">
            {([["clock", `${items.length} Aufgaben · ca. ${mins} Minuten`, `${items.length} tasks · about ${mins} minutes`], ["play", part.plays, EN_PLAYS(part.plays)], ["check", "Lies zuerst die Aufgaben, du hast kurz Zeit", "Read the tasks first, you get a short moment"]] as const).map(([ic, de, e]) => (
              <div key={ic} className="flex items-center gap-3"><span className="flex size-8 flex-none items-center justify-center rounded-[10px] bg-card"><Icon name={ic} size={16} /></span><span className="text-sm leading-snug font-medium">{de}<En className="text-xs">{e}</En></span></div>
            ))}
          </section>
          <De as="p" text={part.intro} className="text-sm leading-relaxed text-ink-2" />
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-[15px] font-semibold">Wie möchtest du üben?<En className="inline text-[13px]"> · How do you want to practise?</En></legend>
            {([["pruefung", "Prüfungsmodus", "Kein Zurückspulen, wie in der echten Prüfung.", "No rewind, like the real exam."], ["ueben", "Übungsmodus", "10 Sekunden zurück, langsamer hören, Text lesen.", "Back 10 seconds, slower speed, read the text."]] as const).map(([v, t, d, e]) => (
              <label key={v} className={`flex min-h-[76px] cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-2.5 ${mode === v ? "border-ink bg-mark" : "border-line bg-card"}`}>
                <input type="radio" name="mode" checked={mode === v} onChange={() => setMode(v)} className="size-5 flex-none accent-[var(--ink)]" />
                <span className="flex-1"><span className="block font-semibold">{t}</span><span className="block text-[13px] text-ink-2">{d}</span><En className="text-xs">{e}</En></span>
              </label>
            ))}
          </fieldset>
          <button onClick={() => speak("Das ist ein Test. Hören Sie bitte gut zu.", { voice, rate: settings.rate })} className="flex min-h-12 items-center gap-2.5 rounded-[14px] border border-line px-3.5 text-[15px] font-medium"><Icon name="speaker" size={18} /><span className="flex-1 text-left">Ton testen<En className="text-xs">Test the sound</En></span></button>
          {part.audio ? null : <p className="text-[13px] text-mute">Für diesen Satz liest eine Computerstimme vor. Der Modellsatz (Satz 1) hat die Original-Aufnahmen.<En className="text-xs">A computer voice reads this set. The model set (set 1) has the original recordings.</En></p>}
          <div className="sticky bottom-0 mt-auto bg-paper pt-2 pb-[max(12px,env(safe-area-inset-bottom))]"><Primary className="w-full" onClick={() => { setPhase("play"); }}><Bi de="Hören starten" en="Start listening" /> <Icon name="play" size={16} /></Primary></div>
        </main>
      </>
    );
  }

  const groups: { g: string; its: HItem[] }[] = [];
  items.forEach((x) => { const g = x.g || ""; const last = groups[groups.length - 1]; if (last && last.g === g) last.its.push(x); else groups.push({ g, its: [x] }); });
  const canSeek = mode === "ueben";
  return (
    <>
      <FocusBar close={`/pruefungen/${setId}/`} title={`${title} · ${part.title}`} sub={`${setName} · ${canSeek ? "Übungsmodus" : "Prüfungsmodus"} · wird gespeichert`} right={marker.button} />
      {marker.bar}
      <div ref={area} className={`${marker.className} flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[5fr_7fr]`}>
        <section aria-label="Audio und Hinweise" className="sticky top-[60px] z-10 border-b border-line bg-paper px-4 py-3 md:static md:border-r md:border-b-0 md:bg-fog md:px-14 md:py-10">
          <div className="mx-auto max-w-[460px]">
            <PlayerCard player={player} canSeek={canSeek} label={part.title} />
            <p className="mt-4 hidden text-sm leading-relaxed text-ink-2 md:block">Lies die Aufgaben rechts, während der Text läuft. Der Text bleibt bis zur Auswertung verborgen.<En className="text-xs">Read the tasks on the right while the audio plays. The transcript stays hidden until the review.</En></p>
          </div>
        </section>
        <section aria-label="Aufgaben" tabIndex={-1} className="flex flex-1 flex-col gap-6 px-5 py-5 md:max-h-[calc(100dvh-60px)] md:overflow-y-auto md:px-16 md:pt-10 md:pb-0">
          <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6">
            {groups.map((gr) => (
              <div key={gr.g || "x"} className="flex flex-col gap-6">
                {gr.g && <div className="-mb-2 text-[13px] font-semibold text-mute">Aufgaben zu {gr.g}<En className="inline text-xs"> · Tasks for {gr.g.replace("Text", "text")}</En></div>}
                {gr.its.map((it) => <Question key={it.n} part={part} it={it} given={answers[it.n]} onPick={(v) => answer(key, it.n, v)} />)}
              </div>
            ))}
            <div className="sticky bottom-0 flex flex-col gap-1.5 bg-paper pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:pb-6">
              <Primary className="w-full" onClick={() => { player.pause(); finish(key, correct, items.length); }}>{open ? `Auswerten · ${open} offen` : "Auswerten"}</Primary>
              {open > 0 && <p className="text-center text-xs text-mute">Offene Aufgaben zählen als falsch.<En className="inline"> · Open tasks count as wrong.</En></p>}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
