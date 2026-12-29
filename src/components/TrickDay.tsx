"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { dayKey } from "@/lib/dates";
import { speak } from "@/lib/speech";
import { trickOfDay } from "@/lib/trickday";
import { plain } from "@/lib/tipps";
import { Icon } from "@/components/Icon";
import { En } from "@/components/En";

/** Heute: guess first, then see the rule. The answer is kept until midnight. */
export function TrickDay() {
  const settings = useStore((s) => s.settings), setSettings = useStore((s) => s.setSettings);
  const day = dayKey(), { tip, q } = trickOfDay(day);
  const [d, ...rest] = (settings.trick ?? "").split("|"), saved = rest.join("|");
  const pick = d === day && q.options.includes(saved) ? saved : null, answered = pick !== null, [a, b] = q.q.split("___");
  const full = (b === undefined ? q.q.replace(/ → .*/, "") : q.q.replace("___", q.answer)).replace(/[„“]/g, "");
  return (
    <section aria-labelledby="trick-day" className="rounded-[24px] border border-line bg-card p-5 md:px-7 md:py-6">
      <div className="flex items-baseline justify-between"><h2 id="trick-day" className="text-base font-semibold md:text-lg">Trick des Tages</h2><span className="text-[13px] text-mute">1 Min.</span></div>
      <div className="mt-2.5 flex items-center gap-3"><span aria-hidden="true" className="flex-none rounded-[10px] bg-mark px-2.5 py-1.5 font-serif text-[18px] font-semibold text-ink">{tip.sign}</span><span className="text-[14px] text-ink-2">{tip.title}</span></div>
      <p className="mt-3 font-serif text-[23px] leading-snug font-semibold" lang="de" translate="no">{b === undefined ? q.q : <>{a}<span className="border-b-2 border-ink">{answered ? q.answer : <><span className="sr-only">Lücke</span>{"\u00a0\u00a0\u00a0\u00a0\u00a0"}</>}</span>{b}</>}</p>
      {q.en && b !== undefined && !answered && <En>{q.en}</En>}
      <div role="radiogroup" aria-label="Antworten" className="mt-3 flex flex-col gap-2 md:flex-row" translate="no">
        {q.options.map((o) => { const st = !answered ? "border-line hover:border-ink" : o === q.answer ? "border-ok bg-ok/10" : o === pick ? "border-bad bg-bad/10" : "border-line text-mute";
          return <button key={o} role="radio" aria-checked={pick === o} lang="de" onClick={() => { if (!answered) setSettings({ trick: `${day}|${o}` }); }} className={`flex min-h-[52px] flex-1 items-center justify-between gap-3 rounded-[14px] border-[1.5px] px-4 text-left text-[17px] ${st}`}>{o}{answered && o === q.answer && <Icon name="check" size={18} />}</button>; })}
      </div>
      <div aria-live="polite">
        {answered ? (
          <>
            <div className="mt-3 flex items-center gap-3 rounded-[14px] bg-fog p-3.5"><div className="min-w-0 flex-1"><b className="text-[15px]">{pick === q.answer ? "Richtig." : "Nicht ganz."}{b !== undefined && " Sag den Satz laut."}</b><p className="mt-1 text-[15px]">{plain(q.why)}</p><En>{q.whyEn}</En></div>
              <button aria-label={`Anhören: ${full}`} onClick={() => speak(full, settings)} className="flex size-11 flex-none items-center justify-center rounded-full border border-line"><Icon name="speaker" size={16} /></button></div>
            <Link href={`/bibliothek/tipps/${tip.id}/`} className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4">Ganzen Tipp ansehen</Link>
          </>
        ) : <p className="mt-2 text-[13px] text-mute">Erst raten, dann siehst du den Trick.</p>}
      </div>
    </section>
  );
}
