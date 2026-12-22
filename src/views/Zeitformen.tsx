"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { speak } from "@/lib/speech";
import { ZEITEN, ZFILTERS, ZRULES, filterZ, formsOf, plain, type Person, type Zeit, type ZFilter } from "@/lib/zeiten";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";

const M = ({ on, children }: { on: boolean; children: React.ReactNode }) => <span className={on ? "rounded bg-mark px-1" : ""}>{children}</span>;
const who = (p: Person) => (p === "ich" ? "ich" : "er/sie/es");

/** Präsens, Präteritum and Perfekt side by side. Yellow: irregular form or "sein". */
export function Zeitformen() {
  const settings = useStore((s) => s.settings);
  const [f, setF] = useState<ZFilter>("alle"); const [p, setP] = useState<Person>("ich"); const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => filterZ(f), [f]);
  const say = (t: string) => speak(t.replace(" …", ""), settings);
  const lines = (z: Zeit) => { const x = formsOf(z, p); return [
    { t: "Präsens", say: `${p} ${x.praes}`, el: <M on={x.praesOdd}>{x.praes}</M> },
    { t: "Präteritum", say: `${p} ${x.praet}`, el: <M on={z.praetOdd}>{x.praet}</M> },
    { t: "Perfekt", say: `${p} ${x.aux} ${x.part}`, el: <><M on={z.sein}>{x.aux}</M> <M on={z.partOdd}>{x.part}</M></> },
  ]; };
  return (
    <>
      <details className="group mb-4 rounded-2xl border border-line">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[16px] font-semibold">Regeln: haben oder sein, ge-, Präteritum<Icon name="down" size={18} className="ml-auto flex-none text-mute transition-transform group-open:rotate-180" /></summary>
        <ol className="flex flex-col divide-y divide-line border-t border-line px-4">
          {ZRULES.map((r) => <li key={r.en} className="py-3"><p className="max-w-[720px] text-[16px] leading-relaxed">{r.de}</p><En>{r.en}</En><ul className="mt-1.5 text-[15px] text-ink-2">{r.ex.map((e) => <li key={e} lang="de">{e}</li>)}</ul></li>)}
        </ol>
      </details>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Person" className="inline-flex rounded-xl bg-fog p-1">
          {(["ich", "er"] as const).map((x) => <button key={x} aria-pressed={p === x} onClick={() => setP(x)} className={`min-h-11 rounded-[9px] px-4 text-[15px] ${p === x ? "bg-card font-semibold" : "text-ink-2"}`}>{who(x)}</button>)}
        </div>
        <span className="text-[13px] text-mute">Gelb: unregelmäßig oder mit „sein“</span>
      </div>
      <div role="group" aria-label="Verben filtern" className="-mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {ZFILTERS.map((x) => <button key={x.id} aria-pressed={f === x.id} onClick={() => { setF(x.id); setOpen(null); }} className={`min-h-11 flex-none rounded-full px-4 text-[14px] ${f === x.id ? "bg-ink font-semibold text-paper" : "border border-line"}`}>{x.de}{x.id === "alle" ? ` ${ZEITEN.length}` : ""}</button>)}
      </div>
      {/* Phone: the three forms in one line, tap for audio and the example. */}
      <ul className="border-t border-line md:hidden">
        {list.map((z) => { const o = open === z.verb.inf, x = formsOf(z, p); return (
          <li key={z.verb.inf} className="border-b border-line">
            <button aria-expanded={o} onClick={() => setOpen(o ? null : z.verb.inf)} className="flex min-h-16 w-full items-center gap-3 py-2.5 text-left">
              <span className="min-w-0 flex-1"><b className="text-[18px] font-semibold">{z.verb.inf}</b> <span lang="en" className="text-[13px] text-mute">{z.verb.en}</span>
                <span className="mt-0.5 block text-[15px] leading-relaxed"><M on={x.praesOdd}>{x.praes}</M> · <M on={z.praetOdd}>{x.praet}</M> · <M on={z.sein}>{x.aux}</M> <M on={z.partOdd}>{x.part}</M></span></span>
              <Icon name="down" size={18} className={`flex-none text-mute transition-transform ${o ? "rotate-180" : ""}`} />
            </button>
            {o && (
              <div className="mb-3 rounded-xl bg-fog px-3.5 py-1.5">
                {[...lines(z).map((l) => ({ ...l, el: <>{who(p)} {l.el}</> })), { t: "Beispiel", say: plain(z.de), el: <>{plain(z.de)}<En>{z.en}</En></> }].map((l) => (
                  <div key={l.t} className="flex items-center gap-3 border-b border-line py-1.5 last:border-0">
                    <span className="w-[76px] flex-none text-sm text-ink-2">{l.t}</span><span className="min-w-0 flex-1 text-[16px]">{l.el}</span>
                    <button aria-label={`${z.verb.inf}, ${l.t} anhören`} onClick={() => say(l.say)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line bg-card"><Icon name="speaker" size={16} /></button>
                  </div>))}
              </div>)}
          </li>); })}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-[16px]">
          <thead><tr className="text-left text-[13px] text-mute">{["Infinitiv", "Präsens", "Präteritum", "Perfekt mit Beispiel", "Hören"].map((t) => <th key={t} scope="col" className="px-2 py-2 font-medium first:pl-0">{t}</th>)}</tr></thead>
          <tbody>{list.map((z) => { const l = lines(z); return (
            <tr key={z.verb.inf} className="border-t border-line align-top">
              <th scope="row" className="py-2.5 pr-3 text-left font-semibold">{z.verb.inf}<span lang="en" className="block text-[12px] font-normal text-mute">{z.verb.en}</span></th>
              {l.map((c, i) => <td key={c.t} className="px-2 py-2.5">{c.el}{i === 2 && <span className="mt-0.5 block text-[14px] text-ink-2">{plain(z.de)}<En>{z.en}</En></span>}</td>)}
              <td className="px-2 py-2"><button aria-label={`${z.verb.inf} anhören`} onClick={() => say(`${l.map((c) => c.say).join(". ")}. ${plain(z.de)}`)} className="flex size-11 items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button></td>
            </tr>); })}</tbody>
        </table>
      </div>
    </>
  );
}
