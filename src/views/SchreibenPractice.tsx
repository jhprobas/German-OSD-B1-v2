"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SchreibenTask } from "@/lib/types";
import { useStore, useHydrated } from "@/lib/store";
import { De } from "@/components/Words";
import { En } from "@/components/En";
import { Icon } from "@/components/Icon";
import { Bar, FocusBar, Primary, Secondary } from "@/components/ui";
import { S_OK } from "@/lib/path";

const clock = () => Date.now();
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
const mmss = (s: number) => `${s < 0 ? "−" : ""}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, "0")}`;
const EN_HINT = ["Write an e-mail to a friend (about 80 words). Cover all three points and keep a clear structure: greeting, opening, points in order, closing.", "Write your opinion (about 80 words): say what you think, give a reason, add an example, end briefly.", "Write a formal e-mail (about 40 words). Use the Sie-form, a polite greeting and a closing."];

export function SchreibenPractice({ setId, setName, task, nextHref }: { setId: number; setName: string; task: SchreibenTask; nextHref: string }) {
  const h = useHydrated();
  const { profile, answer, finish, resetAttempt } = useStore();
  const key = `S-${setId}-${task.n}`;
  const nm = profile.name.trim() || "Ihr Name";
  const sub = (t: string) => t.replace(/Jahid( Hasan)?/g, nm);
  const [text, setText] = useState(""); const [ticks, setTicks] = useState<Record<number, boolean>>({});
  const [phase, setPhase] = useState<"write" | "check">("write"); const [started, setStarted] = useState<number | null>(null); const [left, setLeft] = useState(task.time * 60);
  const [loaded, setLoaded] = useState(false); const [chipsOpen, setChipsOpen] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);

  // Load the saved draft once the device storage has been read.
  useEffect(() => {
    if (!h || loaded) return;
    const a = useStore.getState().attempts[key];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (a) { setText(a.answers[0] || ""); setTicks(Object.fromEntries(task.points.map((_, i) => [i, a.answers[i + 1] === "1"]))); if (a.done) setPhase("check"); }
    setLoaded(true);
  }, [h, loaded, key, task.points]);
  // Save the draft shortly after typing stops.
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => { if (text !== (useStore.getState().attempts[key]?.answers[0] || "")) answer(key, 0, text); }, 700);
    return () => clearTimeout(t);
  }, [text, loaded, key, answer]);
  // Timer starts with the first letter and is only a guide: nothing locks when it runs out.
  useEffect(() => {
    if (started == null || phase !== "write") return;
    const t = setInterval(() => setLeft(task.time * 60 - Math.floor((clock() - started) / 1000)), 1000);
    return () => clearInterval(t);
  }, [started, phase, task.time]);

  const n = words(text);
  const results = useMemo(() => {
    const low = text.toLowerCase();
    const auto = task.checks.map(([label, keys]) => ({ label, ok: keys.some((k) => low.includes(k)) }));
    const pts = task.points.map((p, i) => ({ label: p, ok: !!ticks[i] }));
    const len = { label: `Länge: mindestens ${Math.round(task.words * 0.8)} Wörter (du hast ${n})`, ok: n >= task.words * 0.8 };
    return { auto, pts, len, ok: auto.filter((x) => x.ok).length + pts.filter((x) => x.ok).length + (len.ok ? 1 : 0), total: auto.length + pts.length + 1 };
  }, [text, ticks, task, n]);

  const tick = (i: number) => { const v = !ticks[i]; setTicks({ ...ticks, [i]: v }); answer(key, i + 1, v ? "1" : "0"); };
  const insert = (c: string) => {
    const el = ta.current; const chip = sub(c);
    const a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length;
    const pre = text.slice(0, a), post = text.slice(b); const sp = pre && !/[\s\n]$/.test(pre) ? " " : "";
    const next = pre + sp + chip + (/\n$/.test(chip) ? "" : " ") + post; setText(next); if (started == null) setStarted(clock());
    requestAnimationFrame(() => { el?.focus(); const pos = (pre + sp + chip).length + 1; el?.setSelectionRange(pos, pos); });
  };
  const check = () => { answer(key, 0, text); finish(key, results.ok, results.total); setPhase("check"); window.scrollTo({ top: 0 }); };
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard not available */ } };
  // Ticking a point after checking updates the saved result.
  useEffect(() => { if (phase === "check") finish(key, results.ok, results.total); }, [phase, results.ok, results.total, key, finish]);
  const pass = results.ok / results.total >= S_OK;

  return (
    <>
      <FocusBar close={`/pruefungen/${setId}/`} title={`Schreiben Teil ${task.n} · ${task.title}`} sub={`${setName} · ca. ${task.words} Wörter`}
        right={phase === "write" ? <span className={`rounded-full px-3 py-1.5 text-[13px] font-semibold tabular-nums ${left < 0 ? "bg-bad/15 text-bad" : "bg-fog"}`} aria-label={started ? `Noch ${mmss(left)} Minuten` : `${task.time} Minuten Zeit`}><Icon name="clock" size={13} className="mr-1 inline" />{mmss(started ? left : task.time * 60)}</span> : undefined} />
      <main className="mx-auto grid w-full max-w-[1100px] flex-1 grid-cols-[minmax(0,1fr)] gap-5 px-5 py-5 md:grid-cols-[5fr_7fr] md:gap-8 md:py-8">
        <section aria-labelledby="aufgabe" className="flex flex-col gap-3.5 md:sticky md:top-[84px] md:self-start">
          <h1 id="aufgabe" className="sr-only">Aufgabe</h1>
          <De as="p" text={sub(task.task)} className="text-[17px] leading-relaxed" />
          {task.post && (
            <figure className="rounded-2xl bg-fog p-4"><figcaption className="mb-1 text-[13px] text-mute"><b className="text-ink">{task.post.who}</b> · {task.post.when}</figcaption><De as="p" text={task.post.text} className="text-[16px] leading-relaxed" /></figure>
          )}
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[15px] font-semibold">Inhaltspunkte<span className="ml-2 text-[13px] font-normal text-mute">abhaken, wenn du sie geschrieben hast</span></legend>
            {task.points.map((p, i) => (
              <label key={i} className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5 text-[16px]">
                <input type="checkbox" checked={!!ticks[i]} onChange={() => tick(i)} className="mt-1 size-5 flex-none accent-ink" />
                <span><De text={sub(p)} /></span>
              </label>
            ))}
          </fieldset>
          <p className="text-[14px] text-ink-2">{task.hint}</p><En>{EN_HINT[task.n - 1]}</En>
        </section>

        {phase === "write" ? (
          <section aria-label="Schreibbereich" className="flex flex-col gap-3 pb-24 md:pb-0">
            <label htmlFor="text" className="text-[15px] font-semibold">Dein Text</label>
            <textarea ref={ta} id="text" lang="de" value={text} onChange={(e) => { setText(e.target.value); if (started == null && e.target.value) setStarted(clock()); }}
              placeholder={task.formal ? "Sehr geehrte Frau …," : "Liebe …,"} rows={11} className="min-h-[280px] w-full resize-y rounded-2xl border-[1.5px] border-line bg-card p-4 text-[17px] leading-relaxed outline-none focus:border-ink" />
            <div className="flex items-center gap-3 text-sm"><span className="tabular-nums"><b>{n}</b> von ca. {task.words} Wörtern</span><div className="flex-1"><Bar value={(n / task.words) * 100} pass={80} h={6} label={`${n} von ${task.words} Wörtern`} /></div></div>
            <div>
              <button aria-expanded={chipsOpen} onClick={() => setChipsOpen(!chipsOpen)} className="flex min-h-11 items-center gap-1.5 text-[15px] font-semibold"><Icon name="down" size={16} className={`transition-transform ${chipsOpen ? "rotate-180" : ""}`} />Bausteine zum Einfügen</button>
              {chipsOpen && <div className="mt-1 flex flex-wrap gap-2">{task.chips.map((c) => <button key={c} onClick={() => insert(c)} className="min-h-11 rounded-full border border-line bg-card px-3.5 py-2 text-left text-[14px] hover:border-ink">{sub(c).replace(/\n/g, " ")}</button>)}</div>}
            </div>
            <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper p-3 md:static md:border-0 md:bg-transparent md:p-0">
              <div className="mx-auto max-w-[1100px] md:max-w-none"><Primary className="w-full" disabled={n < 5} onClick={check}>Prüfen</Primary></div>
            </div>
          </section>
        ) : (
          <section aria-labelledby="erg" className="flex flex-col gap-4 pb-6">
            <div>
              <div className="text-sm text-mute">Dein Selbstcheck</div>
              <h2 id="erg" className="font-serif text-[40px] leading-none font-semibold">{results.ok} von {results.total}</h2>
              <p className="mt-1.5 text-[15px]">{pass ? "Gut gelöst. Vergleiche jetzt mit dem Mustertext." : "Noch nicht ganz. Ergänze, was fehlt, und prüfe noch einmal."}</p>
              <En>This checks structure and key phrases. It does not judge grammar. Ask your teacher to read your text.</En>
            </div>
            <ul className="divide-y divide-line rounded-2xl border border-line">
              {[...results.pts, ...results.auto, results.len].map((c, i) => (
                <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-[15px]">
                  <span className={`mt-0.5 flex size-6 flex-none items-center justify-center rounded-full ${c.ok ? "bg-ink text-paper" : "border border-line text-mute"}`}>{c.ok ? <Icon name="check" size={14} /> : <Icon name="close" size={12} />}</span>
                  <span className={c.ok ? "" : "text-ink-2"}>{sub(c.label)}<span className="sr-only">{c.ok ? " erfüllt" : " nicht erfüllt"}</span></span>
                </li>
              ))}
            </ul>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-line p-4"><h3 className="mb-1.5 text-[15px] font-semibold">Dein Text <span className="font-normal text-mute">· {n} Wörter</span></h3><p className="text-[16px] leading-relaxed whitespace-pre-wrap">{text}</p></div>
              <div className="rounded-2xl bg-mark p-4"><h3 className="mb-1.5 text-[15px] font-semibold">Mustertext</h3><De as="p" text={sub(task.model)} className="text-[16px] leading-relaxed whitespace-pre-wrap" /></div>
            </div>
            <div className="flex flex-col gap-2.5 md:flex-row">
              <Secondary onClick={() => setPhase("write")} className="md:flex-1">Text überarbeiten</Secondary>
              <Secondary onClick={copy} className="md:flex-1">{copied ? "Kopiert" : "Text kopieren für Lehrer/in"}</Secondary>
              <Primary href={nextHref} className="md:flex-1">{task.n < 3 ? `Weiter mit Teil ${task.n + 1}` : "Zum Satz"}</Primary>
            </div>
            <button onClick={() => { resetAttempt(key); setText(""); setTicks({}); setStarted(null); setLeft(task.time * 60); setPhase("write"); }} className="self-start min-h-11 text-sm font-semibold text-ink-2 underline-offset-4 hover:underline">Neu schreiben</button>
          </section>
        )}
      </main>
    </>
  );
}
