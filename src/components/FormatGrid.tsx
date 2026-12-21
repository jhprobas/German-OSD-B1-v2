"use client";
import Link from "next/link";
import type { Attempt } from "@/lib/store";

type State = "done" | "try" | "open";
const MODS = [
  { mod: "lesen", name: "Lesen", n: 5, pre: "L", scored: true },
  { mod: "hoeren", name: "Hören", n: 4, pre: "H", scored: true },
  { mod: "schreiben", name: "Schreiben", n: 3, pre: "S", scored: false },
  { mod: "sprechen", name: "Sprechen", n: 3, pre: "P", scored: false },
] as const;

/** Best attempt for a module Teil across all sets (Sprechen: any task of that Teil). */
function best(attempts: Record<string, Attempt>, pre: string, teil: number) {
  let b: Attempt | null = null;
  for (const [k, a] of Object.entries(attempts)) {
    if (!a.done) continue;
    const p = k.split("-");
    const hit = pre === "P" ? p[0] === "P" && p[1] === String(teil) : p[0] === pre && p[2] === String(teil);
    if (hit && (!b || (a.total ? a.correct / a.total : 0) > (b.total ? b.correct / b.total : 0))) b = a;
  }
  return b;
}

/** Module × Teil grid: every Teil is one tap away. Black: passed (60 %+), yellow: tried, dashed: not yet. */
export function FormatGrid({ attempts }: { attempts: Record<string, Attempt> }) {
  return (
    <section aria-labelledby="fmt" className="rounded-[20px] border border-line p-4 md:p-6">
      <div className="mb-3 flex flex-col gap-1 md:flex-row md:items-baseline">
        <h2 id="fmt" className="flex-1 text-base font-semibold md:text-lg">Prüfungsformat · jeder Teil ist offen</h2>
        <span className="text-[13px] text-mute">schwarz: geschafft · gelb: angefangen · gestrichelt: noch offen</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {MODS.map((m) => (
          <div key={m.mod} className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-2.5">
            <Link href={`/module/${m.mod}/`} className="flex min-h-11 items-center text-[15px] font-semibold md:w-[110px] md:flex-none">{m.name}</Link>
            <div className="grid flex-1 grid-cols-5 gap-1.5 md:gap-2.5">
              {Array.from({ length: m.n }, (_, i) => {
                const a = best(attempts, m.pre, i + 1);
                const st: State = !a ? "open" : !m.scored || (a.total && a.correct / a.total >= 0.6) ? "done" : "try";
                const score = !a ? "" : m.scored ? `${a.correct}/${a.total}` : "geübt";
                const cls = st === "done" ? "bg-ink text-paper" : st === "try" ? "bg-mark text-ink" : "border-[1.5px] border-dashed border-line text-ink-2";
                return (
                  <Link key={i} href={`/module/${m.mod}/#teil-${i + 1}`} aria-label={`${m.name} Teil ${i + 1}${a ? `, ${st === "done" ? "geschafft" : "angefangen"}, ${score}` : ", noch offen"}`}
                    className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-1 text-[14px] font-semibold md:flex-row md:gap-2 md:text-[15px] ${cls}`}>
                    <span><span className="hidden md:inline">Teil </span>{i + 1}</span>{score && <span className="text-[11px] font-medium opacity-80 md:text-xs">{score}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
