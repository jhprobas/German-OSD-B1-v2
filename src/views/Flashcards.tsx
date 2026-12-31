"use client";
import { WordPicture } from "@/components/WordPicture";
import { useEffect, useMemo, useState } from "react";
import { useStore, useHydrated, useNow } from "@/lib/store";
import { loadLookup } from "@/lib/lookup";
import { speak } from "@/lib/speech";
import { Icon } from "@/components/Icon";
import { Bar, FocusBar, Primary, Secondary } from "@/components/ui";
import { De } from "@/components/Words";

type Card = { key: string; base: string; art: string; level: string; means: string[]; sent: [string, string] | null };

export function Flashcards({ title, back, words }: { title: string; back: string; words: Card[] | null }) {
  const h = useHydrated(); const { srs, grade, settings } = useStore();
  const [due, setDue] = useState<Card[] | null>(null);
  const nowT = useNow();
  useEffect(() => {
    if (words || !h) return;
    const keys = Object.entries(srs).filter(([, v]) => v.due <= nowT).sort((a, b) => a[1].due - b[1].due).map(([k]) => k).slice(0, 40);
    loadLookup().then((d) => setDue(keys.filter((k) => d.words[k]).map((k) => ({ key: k, base: d.words[k][0], art: d.words[k][1], level: d.words[k][3], means: d.words[k][2], sent: null }))));
  }, [words, h]); // eslint-disable-line react-hooks/exhaustive-deps
  const deck = useMemo(() => {
    const all = words ?? due ?? [];
    return words ? [...all.filter((w) => (srs[w.key]?.box ?? 0) < 2), ...all.filter((w) => (srs[w.key]?.box ?? 0) >= 2)] : all;
  }, [words, due, h]); // eslint-disable-line react-hooks/exhaustive-deps
  const [q, setQueue] = useState<string[] | null>(null);
  const queue = q ?? (deck.length ? deck.map((w) => w.key) : null);
  const [flip, setFlip] = useState(false);
  const [stats, setStats] = useState({ ok: 0, hard: 0, again: 0 });
  const byKey = useMemo(() => Object.fromEntries(deck.map((w) => [w.key, w])), [deck]);
  const cur = queue && queue.length ? byKey[queue[0]] : null;
  const total = deck.length;
  const doneCount = total - (queue?.filter((k, i) => queue.indexOf(k) === i).length ?? total);

  const answer = (r: 0 | 1 | 2) => {
    if (!cur || !queue) return;
    grade(cur.key, r); setFlip(false);
    setStats((s) => ({ ok: s.ok + (r === 2 ? 1 : 0), hard: s.hard + (r === 1 ? 1 : 0), again: s.again + (r === 0 ? 1 : 0) }));
    setQueue(r === 0 ? [...queue.slice(1), cur.key] : queue.slice(1));
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === " ") { e.preventDefault(); setFlip((f) => !f); } if (flip) { if (e.key === "1") answer(0); if (e.key === "2") answer(1); if (e.key === "3") answer(2); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  const loading = !h || (!words && !due);
  return (
    <>
      <FocusBar close={back} title={title} sub={queue ? `${Math.min(doneCount + 1, total)} von ${total}` : undefined} />
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-5 py-6">
        {total > 0 && <Bar value={(doneCount / total) * 100} h={5} label={`${doneCount} von ${total} Karten`} />}
        {loading ? <div className="h-[340px] animate-pulse rounded-3xl bg-fog" /> : !total ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center"><h1 className="font-serif text-3xl font-semibold">Nichts fällig.</h1><p className="text-ink-2">Lerne eine neue Lektion in der Bibliothek.</p><Primary href="/bibliothek/">Zur Bibliothek</Primary></div>
        ) : !cur ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <h1 className="font-serif text-4xl font-semibold">Geschafft!</h1>
            <p className="text-ink-2">{stats.ok} gewusst · {stats.hard} schwer · {stats.again} nochmal</p>
            <div className="mt-2 flex gap-2.5"><Secondary href={back}>Zurück</Secondary><Primary onClick={() => { setQueue(deck.map((w) => w.key)); setStats({ ok: 0, hard: 0, again: 0 }); }}>Nochmal alle</Primary></div>
          </div>
        ) : (
          <>
            <button onClick={() => setFlip((f) => !f)} aria-label={flip ? "Karte zurückdrehen" : "Karte umdrehen"} className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-3xl border-[1.5px] border-ink bg-card px-6 py-8 text-center">
              {cur.art && <span className="text-sm text-mute">{cur.art}</span>}
              <span className="font-serif text-[40px] leading-tight font-semibold break-words">{cur.base}</span>
              <span className="text-xs text-mute">{cur.level}</span>
              {flip ? (
                <div className="mt-3 flex flex-col gap-1">
                  <WordPicture word={cur.key} still className="mb-2 max-w-[320px]" />
                  {cur.means.map((m, i) => <span key={i} className="text-lg" lang="en">{m}</span>)}
                  {cur.sent && <span className="mt-3 text-[15px] text-ink-2"><De text={cur.sent[0]} /></span>}
                </div>
              ) : <span className="mt-3 text-sm text-mute">Antippen zum Umdrehen · Leertaste</span>}
            </button>
            <div className="flex justify-center"><Secondary className="min-h-11" onClick={() => speak((cur.art ? cur.art + " " : "") + cur.base, settings)}><Icon name="speaker" size={16} />Anhören</Secondary></div>
            {flip ? (
              <div className="grid grid-cols-3 gap-2.5">
                <button onClick={() => answer(0)} className="min-h-[52px] rounded-[14px] border-[1.5px] border-bad font-semibold text-bad">Nochmal<span className="sr-only"> (Taste 1)</span></button>
                <button onClick={() => answer(1)} className="min-h-[52px] rounded-[14px] border-[1.5px] border-ink font-semibold">Schwer<span className="sr-only"> (Taste 2)</span></button>
                <button onClick={() => answer(2)} className="min-h-[52px] rounded-[14px] bg-ink font-semibold text-paper">Gewusst<span className="sr-only"> (Taste 3)</span></button>
              </div>
            ) : <Primary onClick={() => setFlip(true)}>Lösung zeigen</Primary>}
          </>
        )}
      </main>
    </>
  );
}
