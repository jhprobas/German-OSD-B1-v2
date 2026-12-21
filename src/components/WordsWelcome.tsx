"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { todayKey } from "@/lib/daily";
import { En } from "./En";

/** Once a day, on Heute: invite to the 10 words. "Später" hides it until tomorrow. */
export function WordsWelcome() {
  const h = useHydrated(); const { settings, setSettings, profile } = useStore();
  const t = todayKey();
  const show = h && profile.onboarded && settings.wordsDay !== t && settings.wordsSkip !== t;
  const btn = useRef<HTMLAnchorElement>(null);
  const later = () => setSettings({ wordsSkip: t });
  useEffect(() => {
    if (!show) return;
    btn.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") later(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [show]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 md:items-center" onClick={later}>
      <section role="dialog" aria-modal="true" aria-labelledby="ww" onClick={(e) => e.stopPropagation()} className="w-full max-w-[480px] rounded-t-3xl bg-card p-5 pb-7 md:rounded-3xl md:p-7">
        <div className="text-[13px] text-mute">Heute · ca. 5 Min.</div>
        <h2 id="ww" className="mt-1 font-serif text-[28px] leading-tight font-semibold">10 Wörter für heute</h2>
        <p className="mt-2 text-[15px] text-ink-2">Karten mit Bedeutung, Beispielen und Synonymen, danach ein kurzer Test. Falsche Wörter kommen morgen wieder.<En>Cards with meaning, examples and synonyms, then a short test. Words you miss come back tomorrow.</En></p>
        <div className="mt-5 flex flex-col gap-2">
          <Link ref={btn} href="/woerter/" className="flex min-h-[52px] items-center justify-center rounded-[14px] bg-ink font-semibold text-paper">Los geht’s</Link>
          <button onClick={later} className="min-h-11 text-[15px] font-semibold underline underline-offset-4">Später</button>
        </div>
      </section>
    </div>
  );
}
