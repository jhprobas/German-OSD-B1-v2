// Lernpfad logic: four Stufen per module in a recommended order. Every unit is open (see access.ts for a later Plus plan); 60 % to pass.
import meta from "@/content/meta.json";
import type { Attempt } from "./store";
import { points30, PASS } from "./conv";
import { isLocked } from "./access";
const open = (units: Unit[]) => units.map((u) => ({ ...u, locked: isLocked(u.id), lockReason: isLocked(u.id) ? "Mit Plus" : undefined }));

const SETS = meta.sets;

export type SetLite = { id: number; name: string; official: boolean; parts: { n: number; title: string; items: number; time: number }[]; hoeren: { n: number; title: string; items: number; audio: boolean }[]; schreiben: { n: number; title: string; words: number; time: number }[] };
export type Unit = { id: string; stufe: 1 | 2 | 3 | 4; title: string; sub: string; done: boolean; locked: boolean; href: string; minutes: number; lockReason?: string };

const pct = (a?: Attempt) => (a && a.done && a.total ? a.correct / a.total : 0);
/** Best result for a Lesen Teil across the practice sets (2 to the last set). Set 1 is kept for the Generalprobe. */
export const bestPart = (attempts: Record<string, Attempt>, teil: number) => {
  let best = 0;
  for (let s = 2; s <= SETS; s++) best = Math.max(best, pct(attempts[`L-${s}-${teil}`]));
  return best;
};
/** Next practice set for a Teil: the first not yet tried, else the weakest. */
export const nextSetFor = (attempts: Record<string, Attempt>, teil: number) => {
  for (let s = 2; s <= SETS; s++) if (!attempts[`L-${s}-${teil}`]?.done) return s;
  let w = 2, ws = 2;
  for (let s = 2; s <= SETS; s++) { const p = pct(attempts[`L-${s}-${teil}`]); if (p < ws) { ws = p; w = s; } }
  return w;
};

export const STRATEGY_TITLES = ["Blog · Richtig/Falsch", "Zeitungstexte · a/b/c", "Anzeigen zuordnen", "Meinungen · Ja/Nein", "Regeln · a/b/c"];

export function lesenPath(attempts: Record<string, Attempt>, strategies: Record<string, true>, sets: SetLite[]): Unit[] {
  const units: Unit[] = [];
  // Stufe 1: Grundlagen — a strategy card per Teil.
  STRATEGY_TITLES.forEach((t, i) => units.push({ id: `s1-${i + 1}`, stufe: 1, title: `Strategie Teil ${i + 1}`, sub: t, done: !!strategies[`lesen-${i + 1}`], locked: false, href: `/lernpfad/strategie/${i + 1}/`, minutes: 2 }));
  const s1 = units.every((u) => u.done);
  // Stufe 2: Teil für Teil — 60 % in that Teil in any practice set.
  let prevDone = s1;
  sets[1].parts.forEach((p, i) => {
    const teil = i + 1, done = bestPart(attempts, teil) >= 0.6, set = nextSetFor(attempts, teil);
    units.push({ id: `s2-${teil}`, stufe: 2, title: `Teil ${teil} · ${STRATEGY_TITLES[i].split(" · ")[0]}`, sub: `${p.items} Aufgaben · Satz ${set}`, done, locked: !prevDone, lockReason: teil === 1 ? "Öffnet sich nach den Strategiekarten" : `Öffnet sich nach Teil ${teil - 1}`, href: `/ueben/lesen/${set}/${teil}/`, minutes: Math.max(8, p.time) });
    prevDone = done;
  });
  const s2 = units.filter((u) => u.stufe === 2).every((u) => u.done);
  // Stufe 3: Unter Zeit — a whole Lesen (5 Teile) of one practice set with ≥ 60 points.
  const full = (s: number) => [1, 2, 3, 4, 5].every((t) => attempts[`L-${s}-${t}`]?.done);
  const fullPts = (s: number) => points30([1, 2, 3, 4, 5].reduce((c, t) => c + (attempts[`L-${s}-${t}`]?.correct || 0), 0));
  let s3set = 2; for (let s = 2; s <= SETS; s++) if (!full(s)) { s3set = s; break; }
  const s3done = Array.from({ length: 19 }, (_, i) => i + 2).filter((s) => full(s) && fullPts(s) >= PASS).length >= 2;
  units.push({ id: "s3", stufe: 3, title: "Ganzes Lesen, 65 Minuten", sub: "Zweimal 60 Punkte schaffen", done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: `/pruefungen/${s3set}/`, minutes: 65 });
  // Stufe 4: Generalprobe — the official set.
  const g = full(1) && fullPts(1) >= PASS;
  units.push({ id: "s4", stufe: 4, title: "Generalprobe: Modellsatz", sub: "Offizieller Satz, alle 5 Teile", done: g, locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/pruefungen/probe/", minutes: 65 });
  return open(units);
}

export const currentStufe = (units: Unit[]) => (units.find((u) => !u.done && !u.locked)?.stufe ?? 4) as 1 | 2 | 3 | 4;
export const nextUnit = (units: Unit[]) => units.find((u) => !u.done && !u.locked) || null;

/** Lesen readiness in ÖSD points: best result per Teil, weighted by item count. Null until something is done. */
export function lesenPoints(attempts: Record<string, Attempt>) {
  const items = [6, 6, 7, 7, 4]; let any = false, c = 0;
  items.forEach((n, i) => {
    let best = 0;
    for (let s = 1; s <= SETS; s++) { const a = attempts[`L-${s}-${i + 1}`]; if (a?.done && a.total) { any = true; best = Math.max(best, a.correct / a.total); } }
    c += best * n;
  });
  return any ? points30(c) : null;
}

// ---------- Hören: same four Stufen, attempts keyed H-<set>-<teil> ----------
export const HOEREN_TITLES = ["Fünf kurze Texte", "Vortrag oder Führung", "Gespräch · Richtig/Falsch", "Radiodiskussion · Wer sagt was?"];
const H_ITEMS = [10, 5, 7, 8];
const H_MIN = [10, 8, 8, 12];
const hPct = (attempts: Record<string, Attempt>, s: number, t: number) => pct(attempts[`H-${s}-${t}`]);
export const bestHPart = (attempts: Record<string, Attempt>, teil: number) => { let b = 0; for (let s = 2; s <= SETS; s++) b = Math.max(b, hPct(attempts, s, teil)); return b; };
export const nextHSetFor = (attempts: Record<string, Attempt>, teil: number) => {
  for (let s = 2; s <= SETS; s++) if (!attempts[`H-${s}-${teil}`]?.done) return s;
  let w = 2, ws = 2;
  for (let s = 2; s <= SETS; s++) { const p = hPct(attempts, s, teil); if (p < ws) { ws = p; w = s; } }
  return w;
};

export function hoerenPath(attempts: Record<string, Attempt>, strategies: Record<string, true>): Unit[] {
  const units: Unit[] = [];
  HOEREN_TITLES.forEach((t, i) => units.push({ id: `h1-${i + 1}`, stufe: 1, title: `Strategie Teil ${i + 1}`, sub: t, done: !!strategies[`hoeren-${i + 1}`], locked: false, href: `/lernpfad/hoeren-strategie/${i + 1}/`, minutes: 2 }));
  let prevDone = units.every((u) => u.done);
  [1, 2, 3, 4].forEach((teil) => {
    const done = bestHPart(attempts, teil) >= 0.6, set = nextHSetFor(attempts, teil);
    units.push({ id: `h2-${teil}`, stufe: 2, title: `Teil ${teil} · ${HOEREN_TITLES[teil - 1].split(" · ")[0]}`, sub: `${H_ITEMS[teil - 1]} Aufgaben · Satz ${set}`, done, locked: !prevDone, lockReason: teil === 1 ? "Öffnet sich nach den Strategiekarten" : `Öffnet sich nach Teil ${teil - 1}`, href: `/ueben/hoeren/${set}/${teil}/`, minutes: H_MIN[teil - 1] });
    prevDone = done;
  });
  const s2 = units.filter((u) => u.stufe === 2).every((u) => u.done);
  const full = (s: number) => [1, 2, 3, 4].every((t) => attempts[`H-${s}-${t}`]?.done);
  const fullPts = (s: number) => points30([1, 2, 3, 4].reduce((c, t) => c + (attempts[`H-${s}-${t}`]?.correct || 0), 0));
  let s3set = 2; for (let s = 2; s <= SETS; s++) if (!full(s)) { s3set = s; break; }
  const s3done = Array.from({ length: 19 }, (_, i) => i + 2).filter((s) => full(s) && fullPts(s) >= PASS).length >= 2;
  units.push({ id: "h3", stufe: 3, title: "Ganzes Hören, 40 Minuten", sub: "Zweimal 60 Punkte schaffen", done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: `/pruefungen/${s3set}/`, minutes: 40 });
  const g = full(1) && fullPts(1) >= PASS;
  units.push({ id: "h4", stufe: 4, title: "Generalprobe: Modellsatz", sub: "Offizieller Satz mit Originalton, alle 4 Teile", done: g, locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/pruefungen/probe/", minutes: 40 });
  return open(units);
}

/** Hören readiness in ÖSD points: best result per Teil, weighted by item count. */
export function hoerenPoints(attempts: Record<string, Attempt>) {
  let any = false, c = 0;
  H_ITEMS.forEach((n, i) => {
    let best = 0;
    for (let s = 1; s <= SETS; s++) { const a = attempts[`H-${s}-${i + 1}`]; if (a?.done && a.total) { any = true; best = Math.max(best, a.correct / a.total); } }
    c += best * n;
  });
  return any ? points30(c) : null;
}

// ---------- Schreiben: attempts keyed S-<set>-<teil>; correct/total = criteria met (self-check, not a mark) ----------
export const SCHREIBEN_TITLES = ["E-Mail an einen Freund", "Meinung im Gästebuch", "Formelle E-Mail"];
const S_MIN = [20, 25, 15];
export const S_OK = 0.75; // share of criteria needed for a Teil to count as done
const sPct = (attempts: Record<string, Attempt>, s: number, t: number) => pct(attempts[`S-${s}-${t}`]);
export const bestSPart = (attempts: Record<string, Attempt>, teil: number) => { let b = 0; for (let s = 2; s <= SETS; s++) b = Math.max(b, sPct(attempts, s, teil)); return b; };
export const nextSSetFor = (attempts: Record<string, Attempt>, teil: number) => {
  for (let s = 2; s <= SETS; s++) if (!attempts[`S-${s}-${teil}`]?.done) return s;
  let w = 2, ws = 2;
  for (let s = 2; s <= SETS; s++) { const p = sPct(attempts, s, teil); if (p < ws) { ws = p; w = s; } }
  return w;
};

export function schreibenPath(attempts: Record<string, Attempt>, strategies: Record<string, true>): Unit[] {
  const units: Unit[] = [];
  SCHREIBEN_TITLES.forEach((t, i) => units.push({ id: `w1-${i + 1}`, stufe: 1, title: `Strategie Teil ${i + 1}`, sub: t, done: !!strategies[`schreiben-${i + 1}`], locked: false, href: `/lernpfad/schreiben-strategie/${i + 1}/`, minutes: 2 }));
  let prevDone = units.every((u) => u.done);
  [1, 2, 3].forEach((teil) => {
    const done = bestSPart(attempts, teil) >= S_OK, set = nextSSetFor(attempts, teil);
    units.push({ id: `w2-${teil}`, stufe: 2, title: `Teil ${teil} · ${SCHREIBEN_TITLES[teil - 1]}`, sub: `Satz ${set} · ca. ${S_MIN[teil - 1]} Min.`, done, locked: !prevDone, lockReason: teil === 1 ? "Öffnet sich nach den Strategiekarten" : `Öffnet sich nach Teil ${teil - 1}`, href: `/ueben/schreiben/${set}/${teil}/`, minutes: S_MIN[teil - 1] });
    prevDone = done;
  });
  const s2 = units.filter((u) => u.stufe === 2).every((u) => u.done);
  const full = (s: number) => [1, 2, 3].every((t) => attempts[`S-${s}-${t}`]?.done);
  const fullOk = (s: number) => [1, 2, 3].every((t) => sPct(attempts, s, t) >= S_OK);
  let s3set = 2; for (let s = 2; s <= SETS; s++) if (!full(s)) { s3set = s; break; }
  const s3done = Array.from({ length: 19 }, (_, i) => i + 2).filter((s) => full(s) && fullOk(s)).length >= 2;
  units.push({ id: "w3", stufe: 3, title: "Alle drei Texte, 60 Minuten", sub: "Zweimal alle Kriterien schaffen", done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: `/pruefungen/${s3set}/`, minutes: 60 });
  units.push({ id: "w4", stufe: 4, title: "Generalprobe: Modellsatz", sub: "Offizieller Satz, alle 3 Texte", done: full(1) && fullOk(1), locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/pruefungen/probe/", minutes: 60 });
  return open(units);
}

/** Schreiben readiness: share of criteria met (best per Teil, weighted 1:1:1), shown on the same 0–100 scale. It is a self-check, not an ÖSD mark. */
export function schreibenPoints(attempts: Record<string, Attempt>) {
  let any = false, c = 0;
  [1, 2, 3].forEach((t) => { let b = 0; for (let s = 1; s <= SETS; s++) { const a = attempts[`S-${s}-${t}`]; if (a?.done && a.total) { any = true; b = Math.max(b, a.correct / a.total); } } c += b; });
  return any ? Math.round((c / 3) * 100) : null;
}

// ---------- Sprechen: no automatic marking. Progress = practice done (P-1-<task>, P-2-<topic>, P-3-1) plus one session with a partner (P-4-1). ----------
export const SPRECHEN_TITLES = ["Gemeinsam etwas planen", "Ein Thema präsentieren", "Reagieren und Fragen"];
const doneCount = (attempts: Record<string, Attempt>, prefix: string) => Object.keys(attempts).filter((k) => k.startsWith(prefix) && attempts[k].done).length;
export const sprechenCounts = (attempts: Record<string, Attempt>) => ({ t1: doneCount(attempts, "P-1-"), t2: doneCount(attempts, "P-2-"), t3: attempts["P-3-1"]?.done ? 1 : 0, probe: attempts["P-4-1"]?.done ? 1 : 0 });
export const nextSprechenTask = (attempts: Record<string, Attempt>, prefix: string, n: number) => { for (let i = 2; i <= n; i++) if (!attempts[`${prefix}${i}`]?.done) return i; return 2; };

export function sprechenPath(attempts: Record<string, Attempt>, strategies: Record<string, true>): Unit[] {
  const c = sprechenCounts(attempts);
  const units: Unit[] = [];
  SPRECHEN_TITLES.forEach((t, i) => units.push({ id: `p1-${i + 1}`, stufe: 1, title: `Strategie Teil ${i + 1}`, sub: t, done: !!strategies[`sprechen-${i + 1}`], locked: false, href: `/lernpfad/sprechen-strategie/${i + 1}/`, minutes: 2 }));
  let prev = units.every((u) => u.done);
  const t1 = nextSprechenTask(attempts, "P-1-", 21), t2 = nextSprechenTask(attempts, "P-2-", 36);
  [
    { id: "p2-1", title: "Teil 1 · Gemeinsam planen", sub: `3 Aufgaben üben (${Math.min(c.t1, 3)} von 3)`, done: c.t1 >= 3, href: `/ueben/sprechen/1/${t1}/`, minutes: 5 },
    { id: "p2-2", title: "Teil 2 · Präsentation", sub: `2 Themen üben (${Math.min(c.t2, 2)} von 2)`, done: c.t2 >= 2, href: `/ueben/sprechen/2/${t2}/`, minutes: 20 },
    { id: "p2-3", title: "Teil 3 · Reagieren und Fragen", sub: "Rückmeldung und Frage laut üben", done: c.t3 >= 1, href: "/ueben/sprechen/3/", minutes: 5 },
  ].forEach((u) => { units.push({ ...u, stufe: 2, locked: !prev, lockReason: u.id === "p2-1" ? "Öffnet sich nach den Strategiekarten" : `Öffnet sich nach ${units[units.length - 1].title.split(" · ")[0]}` }); prev = u.done; });
  const s2 = units.filter((u) => u.stufe === 2).every((u) => u.done);
  const s3done = c.t1 >= 8 && c.t2 >= 4;
  units.push({ id: "p3", stufe: 3, title: "Mehr Übung, flüssig sprechen", sub: `Teil 1: ${Math.min(c.t1, 8)} von 8 Aufgaben · Teil 2: ${Math.min(c.t2, 4)} von 4 Themen`, done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: c.t1 < 8 ? `/ueben/sprechen/1/${t1}/` : `/ueben/sprechen/2/${t2}/`, minutes: 20 });
  units.push({ id: "p4", stufe: 4, title: "Generalprobe mit Partner", sub: "Alle 3 Teile mit Lehrer/in oder Lernpartner", done: c.probe >= 1, locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/ueben/sprechen/probe/", minutes: 15 });
  return open(units);
}
/** Sprechen practice coverage on a 0–100 scale (not an ÖSD mark: the app cannot judge speech). */
export function sprechenPoints(attempts: Record<string, Attempt>) {
  const c = sprechenCounts(attempts);
  if (!c.t1 && !c.t2 && !c.t3 && !c.probe) return null;
  return Math.round(((Math.min(c.t1, 8) / 8 + Math.min(c.t2, 4) / 4 + c.t3 + c.probe) / 4) * 100);
}
