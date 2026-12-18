"use client";
import Link from "next/link";
import { useStore, useHydrated } from "@/lib/store";
import { points30, PASS } from "@/lib/conv";
import { Icon } from "@/components/Icon";
import { PageHead } from "@/components/Shell";
import { Bar, Card, Primary, Secondary } from "@/components/ui";

const SET = 1;
type A = ReturnType<typeof useStore.getState>["attempts"];
const sum = (a: A, p: string, n: number) => { const x = Array.from({ length: n }, (_, i) => a[`${p}-${SET}-${i + 1}`]); return { done: x.filter((v) => v?.done).length, correct: x.reduce((c, v) => c + (v?.done ? v.correct : 0), 0), total: x.reduce((c, v) => c + (v?.done ? v.total : 0), 0) }; };

export function Probepruefung() {
  const h = useHydrated(); const attempts = useStore((s) => s.attempts); const reset = useStore((s) => s.resetAttempt);
  const L = sum(attempts, "L", 5), H = sum(attempts, "H", 4), S = sum(attempts, "S", 3);
  const sp = attempts["P-4-1"]?.done;
  const lp = L.done === 5 ? points30(L.correct) : null, hp = H.done === 4 ? points30(H.correct) : null;
  const sPct = S.done === 3 && S.total ? Math.round((S.correct / S.total) * 100) : null;
  const steps = [
    { n: 1, t: "Lesen", sub: "65 Min. · 5 Teile", done: L.done === 5, prog: `${L.done}/5 Teile`, res: lp != null ? `${lp} Punkte` : "", href: `/ueben/lesen/${SET}/${[1, 2, 3, 4, 5].find((t) => !attempts[`L-${SET}-${t}`]?.done) ?? 1}/` },
    { n: 2, t: "Hören", sub: "ca. 40 Min. · 4 Teile · Originalton", done: H.done === 4, prog: `${H.done}/4 Teile`, res: hp != null ? `${hp} Punkte` : "", href: `/ueben/hoeren/${SET}/${[1, 2, 3, 4].find((t) => !attempts[`H-${SET}-${t}`]?.done) ?? 1}/` },
    { n: 3, t: "Schreiben", sub: "60 Min. · 3 Texte", done: S.done === 3, prog: `${S.done}/3 Texte`, res: sPct != null ? `${sPct} % der Kriterien` : "", href: `/ueben/schreiben/${SET}/${[1, 2, 3].find((t) => !attempts[`S-${SET}-${t}`]?.done) ?? 1}/` },
    { n: 4, t: "Sprechen", sub: "ca. 15 Min. · mit Partner", done: !!sp, prog: sp ? "geübt" : "offen", res: sp ? "mit Partner geübt" : "", href: "/ueben/sprechen/probe/" },
  ];
  const next = steps.find((s) => !s.done);
  const allDone = !next;
  const both = lp != null && hp != null;
  const pass = both && lp! >= PASS && hp! >= PASS;
  const weakest = both ? (lp! <= hp! ? "Lesen" : "Hören") : null;
  const resetAll = () => { for (let t = 1; t <= 5; t++) reset(`L-${SET}-${t}`); for (let t = 1; t <= 4; t++) reset(`H-${SET}-${t}`); for (let t = 1; t <= 3; t++) reset(`S-${SET}-${t}`); reset("P-4-1"); };
  return (
    <>
      <Link href="/pruefungen/" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-2"><Icon name="back" size={16} />Prüfungen</Link>
      <PageHead title="Generalprobe" sub="Offizieller Modellsatz, in der Reihenfolge der echten Prüfung: Lesen, Hören, Schreiben, danach Sprechen." />
      <div className="grid gap-4 md:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-3">
          <ol className="flex flex-col gap-3">
            {steps.map((s) => (
              <li key={s.n}>
                <Card className="flex items-center gap-3.5">
                  <span className={`flex size-10 flex-none items-center justify-center rounded-[10px] font-serif text-xl font-semibold ${h && s.done ? "bg-ink text-paper" : s === next ? "bg-mark" : "bg-fog"}`}>{h && s.done ? <Icon name="check" size={18} /> : s.n}</span>
                  <div className="min-w-0 flex-1"><div className="text-[17px] font-semibold">{s.t}</div><div className="text-[13px] text-mute">{s.sub}{h && (s.prog !== "offen" || s.res) ? ` · ${s.res || s.prog}` : ""}</div></div>
                  <Link href={s.href} className="flex min-h-11 flex-none items-center rounded-xl border border-ink px-4 text-sm font-semibold hover:bg-fog" aria-label={`${s.t} ${h && s.done ? "wiederholen" : "öffnen"}`}>{h && s.done ? "Nochmal" : "Öffnen"}</Link>
                </Card>
              </li>
            ))}
          </ol>
          <p className="text-[14px] text-ink-2">Plane etwa 3 Stunden für Lesen, Hören und Schreiben am Stück. Handy auf lautlos, Kopfhörer bereit, Stift und Papier neben dir. Sprechen machst du an einem anderen Tag mit einer Partnerin oder einem Partner.<span lang="en" className="mt-1 block text-[13px] text-mute">Plan about 3 hours for Lesen, Hören and Schreiben in one go. Do Sprechen on another day with a partner.</span></p>
        </div>
        <aside className="flex flex-col gap-3">
          <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Dein Ergebnis</h2>
            {!h ? null : !both ? (
              <p className="text-[15px] text-ink-2">Das Ergebnis erscheint, sobald Lesen und Hören fertig sind. Beide zählen mit 100 Punkten, bestanden ist ab {PASS}.</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  {[["Lesen", lp!], ["Hören", hp!]].map(([t, p]) => (
                    <div key={t as string}><div className="text-[13px] text-mute">{t}</div><div className="font-serif text-4xl font-semibold leading-none">{p}</div><Bar value={p as number} pass={PASS} h={6} /></div>
                  ))}
                </div>
                <p className="text-[15px]">{pass ? "Beide Module liegen über der Linie. So kannst du in die Prüfung gehen." : `${weakest} liegt noch unter ${PASS}. Übe zuerst ${weakest}, dann nochmal die Probe.`}</p>
              </>
            )}
            {h && S.done === 3 && <p className="text-[14px] text-ink-2">Schreiben: {sPct} % der Kriterien erfüllt. Das ist ein Selbstcheck, keine ÖSD-Note. Zeig deine Texte deiner Lehrerin oder deinem Lehrer.</p>}
            {h && allDone && <p className="text-[14px] text-ink-2">Alle vier Teile sind geübt.</p>}
          </Card>
          {next ? <Primary href={next.href}>{h && steps.some((s) => s.done) ? `Weiter mit ${next.t}` : "Mit Lesen beginnen"}</Primary> : <Secondary onClick={resetAll}>Probe zurücksetzen und neu starten</Secondary>}
        </aside>
      </div>
    </>
  );
}
