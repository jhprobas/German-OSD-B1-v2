"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { lesenPath, hoerenPath, schreibenPath, sprechenPath, currentStufe, type SetLite, type Unit } from "@/lib/path";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/Shell";
import { Primary, Skeleton } from "@/components/ui";

const STUFEN = ["Grundlagen", "Teil für Teil", "Unter Zeit", "Generalprobe"];
const MODS = ["Lesen", "Hören", "Schreiben", "Sprechen"];

function Step({ u, last, current }: { u: Unit; last: boolean; current: boolean }) {
  const state = u.done ? "done" : u.locked ? "lock" : current ? "now" : "open";
  const dot = { done: "bg-ink text-paper border-ink", now: "bg-mark text-ink border-ink", open: "bg-card text-ink border-ink", lock: "bg-card text-mute border-line" }[state];
  return (
    <li className="flex gap-3.5">
      <div className="flex w-8 flex-none flex-col items-center">
        <span className={`flex size-8 flex-none items-center justify-center rounded-full border-2 ${dot}`}><Icon name={u.done ? "check" : u.locked ? "lock" : "play"} size={u.done ? 15 : 13} /></span>
        {!last && <span className={`mt-1 w-0.5 flex-1 ${u.done ? "bg-ink" : "bg-line"}`} />}
      </div>
      <div className="min-w-0 flex-1 pb-4">
        {current ? (
          <div className="flex flex-col gap-2.5 rounded-2xl border-[1.5px] border-ink p-3.5">
            <div><div className="text-xs text-mute">Jetzt dran · ca. {u.minutes} Min.</div><div className="font-serif text-[22px] leading-tight font-semibold">{u.title}</div><div className="mt-1 text-[13px] text-ink-2">{u.sub}</div></div>
            <Primary href={u.href} className="min-h-12">Weiter <Icon name="play" size={14} /></Primary>
          </div>
        ) : u.locked ? (
          <div aria-disabled="true"><div className="text-[15px] font-medium text-mute">{u.title}</div><div className="text-[13px] text-mute">{u.lockReason}</div></div>
        ) : (
          <Link href={u.href} className="block rounded-lg hover:bg-fog"><div className="text-[15px] font-medium">{u.title}</div><div className="text-[13px] text-mute">{u.done ? "Geschafft · nochmal üben" : u.sub}</div></Link>
        )}
      </div>
    </li>
  );
}

export function Lernpfad({ sets }: { sets: SetLite[] }) {
  const h = useHydrated();
  const { attempts, strategies } = useStore();
  const [mod, setMod] = useState(0);
  const lesen = useMemo(() => lesenPath(attempts, strategies, sets), [attempts, strategies, sets]);
  const hoeren = useMemo(() => hoerenPath(attempts, strategies), [attempts, strategies]);
  const schreiben = useMemo(() => schreibenPath(attempts, strategies), [attempts, strategies]);
  const sprechen = useMemo(() => sprechenPath(attempts, strategies), [attempts, strategies]);
  const units = [lesen, hoeren, schreiben, sprechen][mod] ?? lesen;
  const cur = currentStufe(units);
  const [views, setViews] = useState<Record<number, number>>({});
  const view = views[mod] ?? null, setView = (n: number) => setViews((v) => ({ ...v, [mod]: n }));
  const stufe = view ?? cur;
  const shown = units.filter((u) => u.stufe === stufe);
  const nextId = units.find((u) => !u.done && !u.locked)?.id;
  const inStufe = (s: number) => units.filter((u) => u.stufe === s);

  return (
    <>
      <PageHead title="Lernpfad" sub="Jedes Modul hat vier Stufen in einer empfohlenen Reihenfolge. Alles ist offen: du kannst jeden Teil jederzeit üben." />
      <div role="tablist" aria-label="Module" className="mb-4 flex gap-6 border-b border-line">
        {MODS.map((m, i) => (
          <button key={m} role="tab" aria-selected={mod === i} onClick={() => setMod(i)} className={`-mb-px min-h-11 min-w-11 border-b-2 py-2.5 text-[15px] ${mod === i ? "border-ink font-semibold" : "border-transparent text-mute"}`}>{m}</button>
        ))}
      </div>
      {!h ? <Skeleton h={420} /> : (
        <>
        {(() => { const left = units.filter((u) => u.stufe === cur && !u.done).length; return left > 0 ? <div className="mb-4 rounded-2xl bg-mark px-4 py-3 text-ink"><div className="text-[13px]">Nächster Meilenstein</div><b className="text-[16px]">Stufe {cur} fertig · noch {left} {left === 1 ? "Einheit" : "Einheiten"}</b></div> : null; })()}
        <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label="Stufen" className="flex gap-1.5 md:flex-col">
            {STUFEN.map((s, i) => {
              const us = inStufe(i + 1), d = us.filter((u) => u.done).length, sel = stufe === i + 1, lock = us.every((u) => u.locked);
              return (
                <button key={s} onClick={() => setView(i + 1)} aria-current={sel ? "step" : undefined}
                  className={`flex flex-1 flex-col gap-1.5 rounded-xl border p-2.5 text-left md:flex-none md:flex-row md:items-center md:gap-3 md:px-3.5 md:py-3 ${sel ? "border-ink bg-mark" : "border-line bg-card"}`}>
                  <span className="flex items-center gap-2 text-[12px] font-semibold md:text-[15px]">{d === us.length ? <Icon name="check" size={15} /> : lock ? <Icon name="lock" size={13} /> : <span className="font-serif text-base">{i + 1}</span>}<span className="hidden md:inline">{s}</span></span>
                  <span className="text-[11px] leading-tight md:hidden">{s}</span>
                  <span className="hidden text-[13px] text-mute md:ml-auto md:inline">{d}/{us.length}</span>
                </button>
              );
            })}
          </nav>
          <section aria-labelledby="stufe-h">
            <div className="mb-3 flex items-baseline justify-between"><h2 id="stufe-h" className="text-[17px] font-semibold">Stufe {stufe} · {STUFEN[stufe - 1]}</h2><span className="text-[13px] text-mute">{shown.filter((u) => u.done).length} von {shown.length}</span></div>
            <ol>{shown.map((u, i) => <Step key={u.id} u={u} last={i === shown.length - 1} current={u.id === nextId} />)}</ol>
          </section>
        </div>
        </>
      )}
    </>
  );
}
