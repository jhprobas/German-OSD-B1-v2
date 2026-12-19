"use client";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useStore, useHydrated, useNow } from "@/lib/store";
import { lesenPath, hoerenPath, schreibenPath, sprechenPath, nextUnit, currentStufe, lesenPoints, hoerenPoints, schreibenPoints, sprechenPoints, type SetLite } from "@/lib/path";
import { daysUntil, greeting, shortDate } from "@/lib/dates";
import { Icon } from "@/components/Icon";
import { Bar, Card, Secondary, Segments, Skeleton } from "@/components/ui";
import { Countdown } from "@/components/Shell";
import type { Level } from "@/lib/types";

const STUFE = ["", "Grundlagen", "Teil für Teil", "Unter Zeit", "Generalprobe"];

export function Heute({ sets, lessons }: { sets: SetLite[]; lessons: Record<Level, string[][]> }) {
  const h = useHydrated(); const router = useRouter();
  const { profile, attempts, strategies, srs, days, history, fixed, kmiss } = useStore();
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
  const after = mods.find((x) => x !== focusMod && (x.p ?? 0) === Math.min(...mods.filter((y) => y !== focusMod).map((y) => y.p ?? 0)));
  const other = after?.m ?? "";
  const due = Object.values(srs).filter((x) => x.due <= now).length;
  // Next word lesson: first lesson (A1 → A2 → B1) with a word not yet seen.
  let nl: { lv: Level; n: number; words: string[] } | null = null;
  for (const lv of ["A1", "A2", "B1"] as Level[]) { const i = lessons[lv].findIndex((ks) => ks.some((k) => !srs[k])); if (i >= 0) { nl = { lv, n: i + 1, words: lessons[lv][i].slice(0, 4) }; break; } }
  const streak = (() => { let c = 0; const d = new Date(); for (;;) { const k = d.toISOString().slice(0, 10); if (days.includes(k)) { c++; d.setDate(d.getDate() - 1); } else break; } return c; })();
  const last = [...history].reverse().find((x) => /^[LHSP]-/.test(x.key));
  const mins = profile.minutes;
  const lesenSteps = lesenUnits.filter((u) => u.done).length, hoerenSteps = hoerenUnits.filter((u) => u.done).length, schreibenSteps = schreibenUnits.filter((u) => u.done).length, sprechenSteps = sprechenUnits.filter((u) => u.done).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm text-mute">{shortDate()}</div>
          <h1 className="mt-1 font-serif text-[34px] leading-[1.05] font-semibold md:text-[46px]">{greeting()}{profile.name ? `, ${profile.name}` : ""}.</h1>
        </div>
        <div className="hidden items-baseline gap-2.5 md:flex">
          <span className="bg-mark px-2 font-serif text-[60px] leading-[.9] font-semibold">{daysUntil(profile.examDate)}</span>
          <span className="text-[15px] leading-tight">Tage bis zur Prüfung<br /><span className="text-mute">{new Date(profile.examDate + "T00:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" })} · {profile.centre.split(",")[0]}</span></span>
        </div>
        <div className="md:hidden"><Countdown /></div>
      </div>

      {next ? (
        <section className="flex flex-col gap-3 rounded-[24px] bg-ink p-5 text-paper md:flex-row md:items-center md:gap-7 md:px-8 md:py-7" aria-labelledby="today">
          <div className="hidden size-[72px] flex-none items-center justify-center rounded-[18px] bg-white/10 md:flex"><Icon name="pruef" size={32} /></div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] opacity-75 md:text-sm">Heute · {focus} · Stufe {next.stufe} {STUFE[next.stufe]} · ca. {next.minutes} Min.</div>
            <h2 id="today" className="mt-1 font-serif text-[28px] leading-tight font-semibold md:text-[34px]">{next.title}</h2>
            <p className="mt-1 text-sm opacity-85 md:text-[15px]">{next.sub}{after ? ` · danach ${other}` : ""}{nl ? ` · danach ${Math.min(10, Math.round(mins / 3))} Min. Wörter` : ""}</p>
          </div>
          <Link href={next.href} className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-[14px] bg-paper px-7 text-base font-semibold text-ink md:min-h-14">Starten <Icon name="play" size={16} /></Link>
        </section>
      ) : (
        <Card><h2 className="font-serif text-2xl font-semibold">Lesen und Hören geschafft.</h2><p className="mt-1 text-ink-2">Mach eine Probeprüfung oder wiederhole Wörter.</p></Card>
      )}

      <div className="grid gap-5 md:grid-cols-[3fr_2fr]">
        <Card>
          <div className="flex items-baseline justify-between"><h2 className="text-base font-semibold md:text-lg">Bereitschaft</h2><span className="text-xs text-mute md:text-[13px]">Punkte · bestanden ab 60</span></div>
          <div className="mt-3 flex flex-col gap-3">
            {[{ m: "Lesen", p: lp }, { m: "Hören", p: hp }, { m: "Schreiben", p: wp }, { m: "Sprechen", p: sp }].map(({ m, p }) => (
              <div key={m} className="grid grid-cols-[84px_minmax(0,1fr)_56px] items-center gap-3 md:grid-cols-[100px_minmax(0,1fr)_56px]">
                <span className="text-sm font-medium md:text-[15px]">{m}</span>
                <Bar value={p ?? 0} pass={60} label={p == null ? `${m}: noch keine Daten` : `${m}: ${p} Punkte`} />
                <span className="text-right text-sm font-semibold tabular-nums">{p ?? "–"}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-ink-2 md:text-sm">
            {lp == null ? "Nach deiner ersten Lesen-Übung siehst du hier deine Punkte." : lp >= 60 ? `Lesen liegt ${lp - 60} Punkte über der Linie.` : `Lesen braucht noch ${60 - lp} Punkte.`} {lp == null ? "" : hp == null ? " Hören: noch keine Übung." : hp >= 60 ? ` Hören liegt ${hp - 60} Punkte über der Linie.` : ` Hören braucht noch ${60 - hp} Punkte.`} {wp == null && sp == null ? "" : " Schreiben und Sprechen zeigen deinen Übungsstand, keine ÖSD-Punkte."}
          </p>
        </Card>
        <Card className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold md:text-lg">{due ? `${due} Wörter fällig` : nl ? `Neue Wörter: ${nl.lv} Lektion ${nl.n}` : "Alle Wörter gelernt"}</h2>
          <div className="flex items-center gap-1.5 text-[13px] text-mute md:text-sm">ca. 5 Min. · <Icon name="flame" size={14} /> {streak} {streak === 1 ? "Tag" : "Tage"} am Stück</div>
          {nl && !due && <div className="flex flex-wrap gap-1.5">{nl.words.map((w) => <span key={w} className="rounded-full bg-fog px-2.5 py-1 text-[13px]">{w}</span>)}</div>}
          <div className="mt-auto pt-1">{due ? <Secondary href="/karten/faellig/">Wiederholen</Secondary> : nl ? <Secondary href={`/bibliothek/${nl.lv}/${nl.n}/`}>Lektion öffnen</Secondary> : null}</div>
        </Card>
      </div>

      {h && openMiss > 0 && <Link href="/fehlerheft/" className="flex min-h-14 items-center justify-between rounded-2xl border border-line bg-card px-4 text-[15px] hover:bg-fog"><span><b>Fehlerheft</b> · {openMiss} offene Fehler<span className="block text-[13px] text-mute">Falsche Antworten noch einmal üben, ca. 5 Min.</span></span><Icon name="chev" size={18} /></Link>}
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between"><h2 className="text-base font-semibold md:text-lg">Dein Weg</h2><Link href="/lernpfad/" className="text-sm font-semibold underline-offset-4 hover:underline">Lernpfad öffnen</Link></div>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {[{ m: "Lesen", s: currentStufe(lesenUnits), t: `${lesenSteps} von ${lesenUnits.length} Schritten` }, { m: "Hören", s: currentStufe(hoerenUnits), t: `${hoerenSteps} von ${hoerenUnits.length} Schritten` }, { m: "Schreiben", s: currentStufe(schreibenUnits), t: `${schreibenSteps} von ${schreibenUnits.length} Schritten` }, { m: "Sprechen", s: currentStufe(sprechenUnits), t: `${sprechenSteps} von ${sprechenUnits.length} Schritten` }].map((x) => (
            <div key={x.m} className="flex flex-col gap-2"><span className="text-[15px] font-semibold">{x.m}</span><Segments n={x.s} /><span className="text-[13px] text-mute">{x.s ? `Stufe ${x.s} · ${x.t}` : x.t}</span></div>
          ))}
        </div>
      </Card>
      {last && (
        <div className="flex items-center justify-between px-1 text-sm text-mute">
          <span>Zuletzt: {last.key.startsWith("P") ? "Übung" : sets[Number(last.key.split("-")[1]) - 1]?.name} · {last.key.startsWith("H") ? "Hören" : last.key.startsWith("S") ? "Schreiben" : last.key.startsWith("P") ? "Sprechen" : "Lesen"} Teil {last.key.split("-")[2]} · {last.correct} von {last.total} {last.key.startsWith("S") ? "Kriterien" : last.key.startsWith("P") ? "Schritte" : "richtig"}</span>
        </div>
      )}
      <p className="text-[13px] text-mute">Tipp: Jedes deutsche Wort zeigt seine Bedeutung. Handy: 2× tippen. Computer: 3× klicken.</p>
    </div>
  );
}
