"use client";
import { WordsWelcome } from "@/components/WordsWelcome";
import { TrickDay } from "@/components/TrickDay";
import { FormatGrid } from "@/components/FormatGrid";
import { todayKey } from "@/lib/daily";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useStore, useHydrated, useNow } from "@/lib/store";
import { lesenPath, hoerenPath, schreibenPath, sprechenPath, nextUnit, currentStufe, lesenPoints, hoerenPoints, schreibenPoints, sprechenPoints, type SetLite } from "@/lib/path";
import { dayKey, daysUntil, greeting, shortDate } from "@/lib/dates";
import { Icon } from "@/components/Icon";
import { Bar, Card, Secondary, Segments, Skeleton } from "@/components/ui";
import { Countdown } from "@/components/Shell";
import type { Level } from "@/lib/types";


export function Heute({ sets, lessons }: { sets: SetLite[]; lessons: Record<Level, string[][]> }) {
  const h = useHydrated(); const router = useRouter();
  const { profile, settings, attempts, strategies, srs, days, history, fixed, kmiss } = useStore();
  const openMiss = Math.max(0, Object.entries(attempts).reduce((n, [k, a]) => n + (/^[LH]-\d+-\d+$/.test(k) && a.done ? a.total - a.correct : 0), 0) - Object.keys(fixed).filter((k) => !k.startsWith("K#")).length) + Object.entries(kmiss).filter(([k, t]) => (fixed[k] || 0) < t).length;
  useEffect(() => { if (h && !profile.onboarded) router.replace("/willkommen/"); }, [h, profile.onboarded, router]);
  const now = useNow();
  const lesenUnits = useMemo(() => lesenPath(attempts, strategies, sets), [attempts, strategies, sets]);
  const hoerenUnits = useMemo(() => hoerenPath(attempts, strategies), [attempts, strategies]);
  const schreibenUnits = useMemo(() => schreibenPath(attempts, strategies), [attempts, strategies]);
  const sprechenUnits = useMemo(() => sprechenPath(attempts, strategies), [attempts, strategies]);
  if (!h || !profile.onboarded) return <div className="space-y-4"><Skeleton h={60} /><Skeleton h={220} /><Skeleton h={180} /></div>;

  const lp = lesenPoints(attempts), hp = hoerenPoints(attempts), wp = schreibenPoints(attempts), sp = sprechenPoints(attempts);
  // Today's focus is the weakest module that still has a next step; ties rotate by day, and a new account starts with Lesen.
  const dayNo = Math.floor(now / 86400000);
  const mods = [
    { m: "Lesen", p: lp, units: lesenUnits }, { m: "Hören", p: hp, units: hoerenUnits }, { m: "Schreiben", p: wp, units: schreibenUnits }, { m: "Sprechen", p: sp, units: sprechenUnits },
  ].map((x) => ({ ...x, next: nextUnit(x.units) })).filter((x) => x.next);
  const low = mods.length ? Math.min(...mods.map((x) => x.p ?? 0)) : 0;
  const tied = mods.filter((x) => (x.p ?? 0) === low);
  const focusMod = tied.length ? tied[lp == null ? 0 : dayNo % tied.length] : null;
  const next = focusMod?.next ?? null, focus = focusMod?.m ?? "Lesen";
  const due = Object.values(srs).filter((x) => x.due <= now).length;
  // Next word lesson: first lesson (A1 → A2 → B1) with a word not yet seen.
  let nl: { lv: Level; n: number; words: string[] } | null = null;
  for (const lv of ["A1", "A2", "B1"] as Level[]) { const i = lessons[lv].findIndex((ks) => ks.some((k) => !srs[k])); if (i >= 0) { nl = { lv, n: i + 1, words: lessons[lv][i].slice(0, 4) }; break; } }
  // Streak with one free rest day per week (Mon–Sun), so one missed day does not reset everything. Today still counts as open.
  const st = (() => {
    const key = dayKey, has = (x: Date) => days.includes(key(x));
    const wk = (x: Date) => { const y = new Date(x); y.setDate(y.getDate() - ((y.getDay() + 6) % 7)); return key(y); };
    const d = new Date(); if (!has(d)) d.setDate(d.getDate() - 1);
    let c = 0; const rest = new Set<string>();
    for (let i = 0; i < 400; i++) {
      if (has(d)) c++;
      else { const prev = new Date(d); prev.setDate(prev.getDate() - 1); if (rest.has(wk(d)) || !has(prev)) break; rest.add(wk(d)); }
      d.setDate(d.getDate() - 1);
    }
    return { c, restLeft: !rest.has(wk(new Date())), today: has(new Date()) };
  })();
  const last = [...history].reverse().find((x) => /^[LHSP]-/.test(x.key));
  const lastText = last ? `${last.key.startsWith("H") ? "Hören" : last.key.startsWith("S") ? "Schreiben" : last.key.startsWith("P") ? "Sprechen" : "Lesen"} Teil ${last.key.split("-")[last.key.startsWith("P") ? 1 : 2]} · ${last.correct} von ${last.total}` : "";
  const lT = [1, 2, 3, 4, 5].filter((t) => Object.keys(attempts).some((k) => k.startsWith("L-") && k.endsWith(`-${t}`) && attempts[k].done)).length, hT = [1, 2, 3, 4].filter((t) => Object.keys(attempts).some((k) => k.startsWith("H-") && k.endsWith(`-${t}`) && attempts[k].done)).length;
  const sCount = Object.keys(attempts).filter((k) => k.startsWith("S-") && attempts[k].done).length, pCount = Object.keys(attempts).filter((k) => k.startsWith("P-") && attempts[k].done).length;
  const msUnits = focusMod?.units ?? lesenUnits, msStufe = currentStufe(msUnits), msLeft = msUnits.filter((u) => u.stufe === msStufe && !u.done).length;
  const wordsDone = settings.wordsDay === todayKey(), firstOpen = wordsDone ? 1 : 0;
  const lesenSteps = lesenUnits.filter((u) => u.done).length, hoerenSteps = hoerenUnits.filter((u) => u.done).length, schreibenSteps = schreibenUnits.filter((u) => u.done).length, sprechenSteps = sprechenUnits.filter((u) => u.done).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm text-mute">{shortDate()}</div>
          <h1 className="mt-1 font-serif text-[34px] leading-[1.05] font-semibold md:text-[46px]">{greeting()}{profile.name ? `, ${profile.name}` : ""}.</h1>
          <p className="mt-1 text-[14px] text-ink-2">{last ? `Zuletzt: ${lastText}` : "Schön, dass du da bist. Fang mit der Aufgabe unten an."}</p>
        </div>
        <div className="hidden items-baseline gap-2.5 md:flex">
          <span className="bg-mark px-2 font-serif text-[60px] leading-[.9] font-semibold">{daysUntil(profile.examDate)}</span>
          <span className="text-[15px] leading-tight">Tage bis zur Prüfung<br /><span className="text-mute">{new Date(profile.examDate + "T00:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" })} · {profile.centre.split(",")[0]}</span></span>
        </div>
        <div className="md:hidden"><Countdown /></div>
      </div>

      <WordsWelcome />
      <section aria-labelledby="today" className="rounded-[24px] border-2 border-ink bg-card p-5 md:px-7 md:py-6">
        <div className="flex items-baseline justify-between"><h2 id="today" className="text-lg font-semibold md:text-xl">Dein Plan für heute</h2><span className="text-[13px] text-mute md:text-sm">ca. {5 + (next?.minutes ?? 0)} Min.</span></div>
        <ol className="mt-2 flex flex-col">
          {[{ t: "10 Wörter für heute", s: "Karten, Beispiele, kurzer Test · ca. 5 Min.", href: "/woerter/", done: wordsDone },
            ...(next ? [{ t: `${focus} · ${next.title}`, s: `${next.sub} · ca. ${next.minutes} Min.`, href: next.href, done: false }] : [])].map((x, k) => (
            <li key={x.t}><Link href={x.href} className="flex min-h-[60px] items-center gap-3.5 py-1.5">
              <span className={`flex size-8 flex-none items-center justify-center rounded-full text-sm font-semibold ${x.done ? "bg-ink text-paper" : k === firstOpen ? "bg-ink text-paper" : "bg-fog"}`}>{x.done ? <Icon name="check" size={16} /> : k + 1}</span>
              <span className="min-w-0 flex-1"><b className={`block text-[16px] ${x.done ? "text-mute line-through" : ""}`}>{x.t}</b><span className="block text-[13px] text-mute">{x.s}</span></span>
            </Link></li>))}
        </ol>
        <Link href={!wordsDone ? "/woerter/" : next?.href ?? "/pruefungen/"} className="mt-2 flex min-h-[52px] items-center justify-center gap-2.5 rounded-[14px] bg-ink font-semibold text-paper">{!wordsDone ? "Starten" : next ? "Weiter" : "Prüfungen"} <Icon name="play" size={16} /></Link>
      </section>

      <div className="flex min-h-14 items-center gap-3 rounded-2xl bg-fog px-4 py-2.5">
        <Icon name="flame" size={18} />
        <span className="flex-1 text-[15px]"><b>{st.c === 0 ? "Heute anfangen" : `${st.c} ${st.c === 1 ? "Tag" : "Tage"} in Folge`}</b>
          <span className="block text-[13px] text-ink-2">{st.c === 0 ? "Eine Übung heute reicht für den Start." : !st.today ? "Heute noch offen" : "Heute geschafft"} · {st.restLeft ? "1 Ruhetag diese Woche frei" : "Ruhetag diese Woche genutzt"}</span></span>
      </div>

      <TrickDay />

      <div className="grid gap-5 md:grid-cols-[3fr_2fr]">
        <Card>
          <div className="flex items-baseline justify-between"><h2 className="text-base font-semibold md:text-lg">Bereit für die Prüfung?</h2><span className="text-xs text-mute md:text-[13px]">noch {daysUntil(profile.examDate)} Tage</span></div>
          <div className="mt-2 flex flex-col">
            {[{ m: "Lesen", p: lp }, { m: "Hören", p: hp }].map(({ m, p }) => (
              <div key={m} className="border-t border-line py-2.5 first:border-t-0">
                <div className="flex items-baseline justify-between text-[15px]"><b>{m}</b><span className="font-semibold tabular-nums">{p == null ? "–" : `${p} %`}</span></div>
                <div className="text-[13px] text-mute">{p == null ? "Noch keine Übung" : (m === "Lesen" ? lT : hT) < (m === "Lesen" ? 5 : 4) ? `${m === "Lesen" ? lT : hT} von ${m === "Lesen" ? 5 : 4} Teilen geübt · Ziel 60 %` : p >= 60 ? `${p - 60} Punkte über dem Ziel von 60 %` : `Noch ${60 - p} Punkte bis zum Ziel von 60 %`}</div>
                <div className="mt-1.5"><Bar value={p ?? 0} pass={60} label={p == null ? `${m}: noch keine Daten` : `${m}: ${p} Prozent`} /></div>
              </div>
            ))}
            <div className="border-t border-line py-2.5"><div className="flex items-baseline justify-between text-[15px]"><b>Schreiben</b><span className="font-semibold">{Math.min(sCount, 12)} von 12 geübt</span></div><div className="text-[13px] text-mute">Die App prüft nur die Form, nicht die Note</div></div>
            <div className="border-t border-line py-2.5"><div className="flex items-baseline justify-between text-[15px]"><b>Sprechen</b><span className="font-semibold">{Math.min(pCount, 12)} von 12 geübt</span></div><div className="text-[13px] text-mute">Am besten laut und mit Uhr</div></div>
          </div>
        </Card>
        <Card className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold md:text-lg">{due ? `${due} Wörter fällig` : "Wortschatz nach Lektion"}</h2>
          <div className="text-[13px] text-mute md:text-sm">ca. 5 Min.</div>
          <p className="text-[14px] text-ink-2">{due ? "Diese Wörter sind heute zum Wiederholen dran." : nl ? `Weiter mit ${nl.lv} Lektion ${nl.n}: Wörter mit Karten und Beispielen.` : "Du hast alle Lektionen gesehen."}</p>
          <div className="mt-auto pt-1">{due ? <Secondary href="/karten/faellig/">Wiederholen</Secondary> : nl ? <Secondary href={`/bibliothek/${nl.lv}/${nl.n}/`}>Lektion öffnen</Secondary> : null}</div>
        </Card>
      </div>

      <FormatGrid attempts={attempts} />

      {h && openMiss > 0 && <Link href="/fehlerheft/" className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-card px-4 text-[15px] hover:bg-fog"><span><b>Fehlerheft</b> · {openMiss} offene Fehler<span className="block text-[13px] text-mute">Falsche Antworten noch einmal üben, ca. 5 Min.</span></span><Icon name="chev" size={18} /></Link>}
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between"><h2 className="text-base font-semibold md:text-lg">Dein Weg</h2><Link href="/lernpfad/" className="flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline">Lernpfad öffnen</Link></div>
        {msLeft > 0 && <div className="rounded-2xl bg-mark px-4 py-3 text-ink"><div className="text-[13px]">Nächster Meilenstein</div><b className="text-[16px]">{focus} Stufe {msStufe} fertig · noch {msLeft} {msLeft === 1 ? "Einheit" : "Einheiten"}</b></div>}
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {[{ m: "Lesen", s: currentStufe(lesenUnits), t: `${lesenSteps} von ${lesenUnits.length} Schritten` }, { m: "Hören", s: currentStufe(hoerenUnits), t: `${hoerenSteps} von ${hoerenUnits.length} Schritten` }, { m: "Schreiben", s: currentStufe(schreibenUnits), t: `${schreibenSteps} von ${schreibenUnits.length} Schritten` }, { m: "Sprechen", s: currentStufe(sprechenUnits), t: `${sprechenSteps} von ${sprechenUnits.length} Schritten` }].map((x) => (
            <div key={x.m} className="flex flex-col gap-2"><span className="text-[15px] font-semibold">{x.m}</span><Segments n={x.s} /><span className="text-[13px] text-mute">{x.s ? `Stufe ${x.s} · ${x.t}` : x.t}</span></div>
          ))}
        </div>
      </Card>
      <Link href="/erinnerung/" className="flex min-h-14 items-center justify-between border-t border-line px-1 text-[15px]"><span><b>Tägliche Erinnerung</b><span className="block text-[13px] text-mute">{settings.remind ? `Im Kalender um ${settings.remind}` : "Aus · Zeit wählen"}</span></span><Icon name="clock" size={18} /></Link>
      <p className="text-[13px] text-mute">Tipp: Jedes deutsche Wort zeigt seine Bedeutung. Handy: 2× tippen. Computer: 3× klicken.</p>
    </div>
  );
}
