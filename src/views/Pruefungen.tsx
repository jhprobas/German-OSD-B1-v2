"use client";
import Link from "next/link";
import { useState } from "react";
import meta from "@/content/meta.json";
import { useStore, useHydrated } from "@/lib/store";
import { points30, PASS } from "@/lib/conv";
import type { SetLite } from "@/lib/path";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/Shell";
import { Bar, Card, Primary } from "@/components/ui";

const lesenOf = (attempts: ReturnType<typeof useStore.getState>["attempts"], id: number) => {
  const parts = [1, 2, 3, 4, 5].map((t) => attempts[`L-${id}-${t}`]);
  const done = parts.filter((a) => a?.done).length;
  const correct = parts.reduce((c, a) => c + (a?.done ? a.correct : 0), 0);
  return { done, pts: done === 5 ? points30(correct) : null, correct };
};

const hoerenOf = (attempts: ReturnType<typeof useStore.getState>["attempts"], id: number) => {
  const parts = [1, 2, 3, 4].map((t) => attempts[`H-${id}-${t}`]);
  const done = parts.filter((a) => a?.done).length;
  const correct = parts.reduce((c, a) => c + (a?.done ? a.correct : 0), 0);
  return { done, pts: done === 4 ? points30(correct) : null, correct };
};

export function Pruefungen({ sets }: { sets: SetLite[] }) {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts);
  const [f, setF] = useState<"alle" | "offen" | "unter">("alle");
  const rows = sets.map((s) => ({ s, l: lesenOf(attempts, s.id), hh: hoerenOf(attempts, s.id) })).filter(({ l }) => f === "alle" || (f === "offen" ? l.done < 5 : l.pts != null && l.pts < PASS));
  return (
    <>
      <PageHead title="Prüfungen" sub={`${sets.length} Sätze im ÖSD-Format, einer davon der Original-Modellsatz. Alle vier Module sind da.`} />
      <section className="mb-5 flex flex-col gap-2 rounded-[20px] bg-ink p-5 text-paper md:flex-row md:items-center md:gap-6 md:p-7">
        <div className="flex-1"><div className="text-[13px] opacity-80">Stufe 4 · Generalprobe</div><h2 className="mt-0.5 font-serif text-2xl leading-tight font-semibold md:text-[28px]">Offizieller Modellsatz</h2><p className="mt-1 text-sm opacity-85">Alle vier Module der Reihe nach, mit Gesamtergebnis. Am besten erst nach Stufe 3.</p></div>
        <Link href="/pruefungen/probe/" className="flex min-h-12 items-center justify-center rounded-[14px] bg-paper px-6 font-semibold text-ink">Öffnen</Link>
      </section>
      <h2 className="mb-2 text-base font-semibold">Nach Modul üben</h2>
      <ul className="mb-6 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {([["lesen", "Lesen", "5 Teile"], ["hoeren", "Hören", "4 Teile"], ["schreiben", "Schreiben", "3 Teile"], ["sprechen", "Sprechen", "3 Teile"]] as const).map(([m, n, t]) => (
          <li key={m}><Link href={`/module/${m}/`} className="flex min-h-16 flex-col justify-center rounded-2xl border border-line px-4 py-3 hover:border-ink"><b className="text-[16px]">{n}</b><span className="text-[13px] text-mute">{t} · jeder Teil offen</span></Link></li>
        ))}
      </ul>
      <h2 className="mb-2 text-base font-semibold">Nach Satz üben</h2>
      <div role="group" aria-label="Filter" className="mb-2 flex gap-2">
        {([["alle", `Alle ${sets.length}`], ["offen", "Offen"], ["unter", "Unter 60"]] as const).map(([k, l]) => (
          <button key={k} aria-pressed={f === k} onClick={() => setF(k)} className={`rounded-full border px-3.5 py-1.5 text-sm ${f === k ? "border-ink bg-ink font-semibold text-paper" : "border-line"}`}>{l}</button>
        ))}
      </div>
      <ul className="grid md:grid-cols-2 md:gap-x-8">
        {rows.map(({ s, l, hh }) => (
          <li key={s.id}><Link href={`/pruefungen/${s.id}/`} className="flex items-center gap-3.5 border-t border-line py-3 hover:bg-fog">
            <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-fog font-serif text-[19px] font-semibold">{s.id}</span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-semibold">{s.name}</span><span className="block text-[13px] text-mute">{!h ? "…" : [l.pts != null ? `Lesen ${l.pts}` : l.done ? `Lesen ${l.done}/5` : "", hh.pts != null ? `Hören ${hh.pts}` : hh.done ? `Hören ${hh.done}/4` : ""].filter(Boolean).join(" · ") || "offen"}</span></span>
            <Icon name="chev" size={18} />
          </Link></li>
        ))}
        {!rows.length && <li className="py-6 text-ink-2">Keine Sätze in diesem Filter.</li>}
      </ul>
    </>
  );
}

export function SetDetail({ set }: { set: SetLite }) {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts);
  const l = lesenOf(attempts, set.id);
  const firstOpen = set.parts.find((p) => !attempts[`L-${set.id}-${p.n}`]?.done)?.n ?? 1;
  const hr = hoerenOf(attempts, set.id);
  const wr = { done: [1, 2, 3].filter((t) => attempts[`S-${set.id}-${t}`]?.done).length };
  const wFirst = set.schreiben.find((p) => !attempts[`S-${set.id}-${p.n}`]?.done)?.n ?? 1;
  const hFirst = set.hoeren.find((p) => !attempts[`H-${set.id}-${p.n}`]?.done)?.n ?? 1;
  return (
    <>
      <Link href="/pruefungen/" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Alle Sätze</Link>
      <PageHead title={set.name} sub={`Satz ${set.id} von ${meta.sets}${set.official ? " · Original-Modellsatz" : ""}`} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 items-center justify-center rounded-[10px] bg-mark font-serif text-xl font-semibold">1</span>
            <div className="flex-1"><h2 className="text-lg font-semibold">Lesen</h2><p className="text-[13px] text-mute">65 Min. · 5 Teile · 30 Aufgaben</p></div>
            {h && l.pts != null && <div className="text-right"><div className="font-serif text-3xl font-semibold">{l.pts}</div><div className="text-xs text-mute">Punkte</div></div>}
          </div>
          {h && l.done > 0 && <Bar value={(l.done / 5) * 100} label={`${l.done} von 5 Teilen geübt`} h={6} />}
          <Primary href={`/ueben/lesen/${set.id}/${firstOpen}/`}>{h && l.done === 5 ? "Wiederholen" : h && l.done ? `Weiter mit Teil ${firstOpen}` : "Mit Teil 1 beginnen"}</Primary>
          <ol className="divide-y divide-line border-t border-line">
            {set.parts.map((p) => { const a = attempts[`L-${set.id}-${p.n}`]; return (
              <li key={p.n}><Link href={`/ueben/lesen/${set.id}/${p.n}/`} className="flex items-center gap-3 py-2.5 hover:bg-fog">
                <span className="flex size-8 flex-none items-center justify-center rounded-lg border border-line text-sm">{p.n}</span>
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{p.title}</span><span className="block text-[13px] text-mute">{p.items} Aufgaben · {p.time} Min.</span></span>
                {h && a?.done && <span className="text-sm font-semibold tabular-nums">{a.correct}/{a.total}</span>}
              </Link></li>); })}
          </ol>
        </Card>
        <Card className="flex flex-col gap-3">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 items-center justify-center rounded-[10px] bg-mark font-serif text-xl font-semibold">2</span>
            <div className="flex-1"><h2 className="text-lg font-semibold">Hören</h2><p className="text-[13px] text-mute">ca. 40 Min. · 4 Teile · 30 Aufgaben · {set.official ? "Original-Aufnahmen" : "Computerstimme"}</p></div>
            {h && hr.pts != null && <div className="text-right"><div className="font-serif text-3xl font-semibold">{hr.pts}</div><div className="text-xs text-mute">Punkte</div></div>}
          </div>
          {h && hr.done > 0 && <Bar value={(hr.done / 4) * 100} label={`${hr.done} von 4 Teilen geübt`} h={6} />}
          <Primary href={`/ueben/hoeren/${set.id}/${hFirst}/`}>{h && hr.done === 4 ? "Wiederholen" : h && hr.done ? `Weiter mit Teil ${hFirst}` : "Mit Teil 1 beginnen"}</Primary>
          <ol className="divide-y divide-line border-t border-line">
            {set.hoeren.map((p) => { const a = attempts[`H-${set.id}-${p.n}`]; return (
              <li key={p.n}><Link href={`/ueben/hoeren/${set.id}/${p.n}/`} className="flex items-center gap-3 py-2.5 hover:bg-fog">
                <span className="flex size-8 flex-none items-center justify-center rounded-lg border border-line text-sm">{p.n}</span>
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{p.title}</span><span className="block text-[13px] text-mute">{p.items} Aufgaben</span></span>
                {h && a?.done && <span className="text-sm font-semibold tabular-nums">{a.correct}/{a.total}</span>}
              </Link></li>); })}
          </ol>
        </Card>
        <Card className="flex flex-col gap-3">
          <div className="flex items-start gap-3.5">
            <span className="flex size-10 items-center justify-center rounded-[10px] bg-mark font-serif text-xl font-semibold">3</span>
            <div className="flex-1"><h2 className="text-lg font-semibold">Schreiben</h2><p className="text-[13px] text-mute">60 Min. · 3 Texte · Selbstcheck mit Mustertext</p></div>
          </div>
          {h && wr.done > 0 && <Bar value={(wr.done / 3) * 100} label={`${wr.done} von 3 Texten geschrieben`} h={6} />}
          <Primary href={`/ueben/schreiben/${set.id}/${wFirst}/`}>{h && wr.done === 3 ? "Wiederholen" : h && wr.done ? `Weiter mit Text ${wFirst}` : "Mit Text 1 beginnen"}</Primary>
          <ol className="divide-y divide-line border-t border-line">
            {set.schreiben.map((p) => { const a = attempts[`S-${set.id}-${p.n}`]; return (
              <li key={p.n}><Link href={`/ueben/schreiben/${set.id}/${p.n}/`} className="flex items-center gap-3 py-2.5 hover:bg-fog">
                <span className="flex size-8 flex-none items-center justify-center rounded-lg border border-line text-sm">{p.n}</span>
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{p.title}</span><span className="block text-[13px] text-mute">ca. {p.words} Wörter · {p.time} Min.</span></span>
                {h && a?.done && <span className="text-sm font-semibold tabular-nums">{a.correct}/{a.total}</span>}
              </Link></li>); })}
          </ol>
        </Card>
        <Card className="flex flex-col gap-3">
          <div className="flex items-start gap-3.5"><span className="flex size-10 items-center justify-center rounded-[10px] bg-mark font-serif text-xl font-semibold">4</span><div className="flex-1"><h2 className="text-lg font-semibold">Sprechen</h2><p className="text-[13px] text-mute">ca. 15 Min. · zu zweit · 3 Teile · gleich für alle Sätze</p></div></div>
          <Primary href="/ueben/sprechen/1/1/">Mit Teil 1 beginnen</Primary>
          <ul className="divide-y divide-line border-t border-line">
            {[["1", "Gemeinsam etwas planen", "/ueben/sprechen/1/1/"], ["2", "Ein Thema präsentieren", "/ueben/sprechen/2/1/"], ["3", "Reagieren und Fragen", "/ueben/sprechen/3/"]].map(([n, t, href]) => (
              <li key={n}><Link href={href} className="flex items-center gap-3 py-2.5 hover:bg-fog"><span className="flex size-8 flex-none items-center justify-center rounded-lg border border-line text-sm">{n}</span><span className="flex-1 text-[15px]">{t}</span></Link></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
