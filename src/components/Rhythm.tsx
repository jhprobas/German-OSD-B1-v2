"use client";
// Speak-along table: a soft beat, one word lights up per beat, the device voice says it, the learner says it too.
// "Aus dem Kopf" hides the columns from `hide` on and shows each word only after the learner had time to say it.
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { pickVoice } from "@/lib/speech";
import type { RhythmTable } from "@/lib/tipps";
import { Icon } from "./Icon";
import { En } from "./En";

const SPEEDS = [["Langsam", 1300], ["Mittel", 900], ["Schnell", 650]] as const;
const pill = (on: boolean) => `flex min-h-11 cursor-pointer items-center rounded-full px-4 text-[15px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${on ? "bg-ink font-semibold text-paper" : "border border-line"}`;

export function Rhythm({ t }: { t: RhythmTable }) {
  const gender = useStore((s) => s.settings.voice);
  const n = t.cols.length, total = t.rows.length * n;
  const [mode, setMode] = useState<"mit" | "kopf">("mit"); const [speed, setSpeed] = useState(1); const [sound, setSound] = useState(true);
  const [at, setAt] = useState(-1); const [shown, setShown] = useState(-1); const [end, setEnd] = useState(false);
  const run = useRef(0), timer = useRef<ReturnType<typeof setTimeout> | null>(null), ctx = useRef<AudioContext | null>(null), rows = useRef<(HTMLTableRowElement | null)[]>([]);
  const cell = (i: number) => t.rows[Math.floor(i / n)][i % n];
  const quiet = () => { run.current++; if (timer.current) clearTimeout(timer.current); if (window.speechSynthesis) speechSynthesis.cancel(); };
  useEffect(() => () => { quiet(); ctx.current?.close().catch(() => {}); ctx.current = null; }, []);

  const beat = (strong: boolean) => {
    const c = ctx.current; if (!c || c.state !== "running") return;
    const o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
    o.frequency.value = strong ? 330 : 220; g.gain.setValueAtTime(strong ? 0.16 : 0.09, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + 0.1);
  };
  const say = (text: string, rate: number, after: () => void) => {
    if (!window.speechSynthesis) return after();
    const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = rate; const v = pickVoice(gender); if (v) u.voice = v;
    u.onend = after; u.onerror = after; speechSynthesis.speak(u);
  };
  const stop = () => { quiet(); setAt(-1); setShown(-1); };
  const play = () => {
    quiet(); const id = run.current, ms = SPEEDS[speed][1], rate = [0.85, 1, 1.15][speed]; setEnd(false); setShown(-1);
    try { ctx.current ??= new AudioContext(); void ctx.current.resume(); } catch { /* no beat, the light still runs */ }
    const step = (i: number) => {
      if (run.current !== id) return;
      if (i >= total) { setAt(-1); setEnd(true); return; }
      const t0 = Date.now(), hidden = mode === "kopf" && i % n >= t.hide, wait = hidden ? ms : 0;
      setAt(i); if (!hidden) setShown(i); beat(i % n === 0); rows.current[Math.floor(i / n)]?.scrollIntoView({ block: "nearest" });
      let gone = false;
      // The next word starts on the beat, or as soon as the voice has finished. The limit keeps it running without a voice.
      const next = () => { if (gone || run.current !== id) return; gone = true; timer.current = setTimeout(() => step(i + 1), Math.max(0, wait + ms * (i % n === n - 1 ? 1.35 : 1) - (Date.now() - t0))); };
      timer.current = setTimeout(() => { if (run.current !== id) return; setShown(i); if (sound) { say(cell(i).de, rate, next); setTimeout(next, 2200); } else next(); }, wait);
    };
    step(0);
  };
  const playing = at >= 0;
  return (
    <section aria-label="Im Rhythmus sprechen" className="mb-7 max-w-[760px]">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Übung">
        {([["mit", "Mitsprechen"], ["kopf", "Aus dem Kopf"]] as const).map(([v, de]) => <label key={v} className={pill(mode === v)}><input type="radio" name="rhythm-mode" className="sr-only" checked={mode === v} onChange={() => { stop(); setEnd(false); setMode(v); }} />{de}</label>)}
      </div>
      <p className="mt-2.5 text-[15px] text-ink-2">{mode === "mit" ? "Drück auf Start und sprich jedes Wort laut mit." : "Sag das verdeckte Wort, bevor es erscheint."}<En>{mode === "mit" ? "Press Start and say every word out loud." : "Say the hidden word before it appears."}</En></p>
      <table className="mt-3 w-full table-fixed border-separate border-spacing-1" translate="no">
        <thead><tr>{t.cols.map((c) => <th key={c.de} scope="col" className="rounded-lg bg-fog px-1 py-2 text-center text-[14px] font-semibold">{c.de}<span className="block text-[13px] font-normal text-ink-2">{c.sub}</span></th>)}</tr></thead>
        <tbody>
          {t.rows.map((r, y) => <tr key={y} ref={(el) => { rows.current[y] = el; }} className="scroll-mt-20 scroll-mb-40">{r.map((c, x) => {
            const i = y * n + x, hide = mode === "kopf" && x >= t.hide && i > shown && !end;
            return <td key={x} className="p-0"><button type="button" aria-label={hide ? `Verdeckt: ${t.cols[x].de}, Zeile ${y + 1}` : `Anhören: ${c.de}`} onClick={() => { if (!hide) { stop(); say(c.de, 1, () => {}); } }} data-on={i === at || undefined} className={`flex min-h-[50px] w-full flex-col items-center justify-center rounded-lg border px-0.5 py-1 leading-tight ${i === at ? "border-ink bg-mark text-ink" : "border-line"}`}><span lang="de" className={`font-semibold break-words ${n > 2 && r.some((z) => z.de.length > 9) ? "text-[15px]" : "text-[18px]"} md:text-[19px]`}>{hide ? "?" : c.de}</span>{c.en && !hide && <span lang="en" className={`text-[12px] ${i === at ? "text-ink-2" : "text-mute"}`}>{c.en}</span>}</button></td>; })}</tr>)}
        </tbody>
      </table>
      <div className="sticky bottom-[72px] z-10 mt-3 mr-[62px] flex items-center gap-2.5 rounded-2xl border border-line bg-paper p-2 md:mr-0 md:bottom-3">
        <button type="button" onClick={playing ? stop : play} className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-ink px-5 font-semibold text-paper">{playing ? "Stopp" : end ? "Noch einmal" : "Start"}{!playing && <Icon name="play" size={14} />}</button>
        <button type="button" aria-label={`Tempo: ${SPEEDS[speed][0]}. Ändern`} onClick={() => { stop(); setSpeed((speed + 1) % 3); }} className="min-h-[52px] min-w-[84px] rounded-[14px] border border-line px-3 text-[14px] font-semibold">{SPEEDS[speed][0]}</button>
        <button type="button" aria-pressed={sound} aria-label="Stimme" onClick={() => { stop(); setSound(!sound); }} className={`flex min-h-[52px] items-center gap-1.5 rounded-[14px] border px-3 text-[14px] font-semibold ${sound ? "border-ink" : "border-line text-mute"}`}><Icon name="speaker" size={16} />{sound ? "An" : "Aus"}</button>
      </div>
      <div aria-live="polite">{end && <p className="mt-3 rounded-2xl bg-fog p-4 text-[15px]">{mode === "mit" ? "Geschafft. Noch einmal schneller, oder versuche es aus dem Kopf." : "Geschafft. Konntest du alle Wörter? Dann mach jetzt das Quiz."}<En>{mode === "mit" ? "Done. Try it faster, or from memory." : "Done. Did you know every word? Then take the quiz."}</En></p>}</div>
    </section>
  );
}
