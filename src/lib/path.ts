// Lernpfad logic for Lesen: four Stufen, units unlock in order, 60 % to pass.
import type { Attempt } from "./store";
import { points30, PASS } from "./conv";

export type SetLite = { id: number; name: string; official: boolean; parts: { n: number; title: string; items: number; time: number }[]; hoeren: { n: number; title: string; items: number; audio: boolean }[] };
export type Unit = { id: string; stufe: 1 | 2 | 3 | 4; title: string; sub: string; done: boolean; locked: boolean; href: string; minutes: number; lockReason?: string };

const pct = (a?: Attempt) => (a && a.done && a.total ? a.correct / a.total : 0);
/** Best result for a Lesen Teil across the practice sets (2–20). Set 1 is kept for the Generalprobe. */
export const bestPart = (attempts: Record<string, Attempt>, teil: number) => {
  let best = 0;
  for (let s = 2; s <= 20; s++) best = Math.max(best, pct(attempts[`L-${s}-${teil}`]));
  return best;
};
/** Next practice set for a Teil: the first not yet tried, else the weakest. */
export const nextSetFor = (attempts: Record<string, Attempt>, teil: number) => {
  for (let s = 2; s <= 20; s++) if (!attempts[`L-${s}-${teil}`]?.done) return s;
  let w = 2, ws = 2;
  for (let s = 2; s <= 20; s++) { const p = pct(attempts[`L-${s}-${teil}`]); if (p < ws) { ws = p; w = s; } }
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
  let s3set = 2; for (let s = 2; s <= 20; s++) if (!full(s)) { s3set = s; break; }
  const s3done = Array.from({ length: 19 }, (_, i) => i + 2).filter((s) => full(s) && fullPts(s) >= PASS).length >= 2;
  units.push({ id: "s3", stufe: 3, title: "Ganzes Lesen, 65 Minuten", sub: "Zweimal 60 Punkte schaffen", done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: `/pruefungen/${s3set}/`, minutes: 65 });
  // Stufe 4: Generalprobe — the official set.
  const g = full(1) && fullPts(1) >= PASS;
  units.push({ id: "s4", stufe: 4, title: "Generalprobe: Modellsatz", sub: "Offizieller Satz, alle 5 Teile", done: g, locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/pruefungen/1/", minutes: 65 });
  return units;
}

export const currentStufe = (units: Unit[]) => (units.find((u) => !u.done && !u.locked)?.stufe ?? 4) as 1 | 2 | 3 | 4;
export const nextUnit = (units: Unit[]) => units.find((u) => !u.done && !u.locked) || null;

/** Lesen readiness in ÖSD points: best result per Teil, weighted by item count. Null until something is done. */
export function lesenPoints(attempts: Record<string, Attempt>) {
  const items = [6, 6, 7, 7, 4]; let any = false, c = 0;
  items.forEach((n, i) => {
    let best = 0;
    for (let s = 1; s <= 20; s++) { const a = attempts[`L-${s}-${i + 1}`]; if (a?.done && a.total) { any = true; best = Math.max(best, a.correct / a.total); } }
    c += best * n;
  });
  return any ? points30(c) : null;
}

// ---------- Hören: same four Stufen, attempts keyed H-<set>-<teil> ----------
export const HOEREN_TITLES = ["Fünf kurze Texte", "Vortrag oder Führung", "Gespräch · Richtig/Falsch", "Radiodiskussion · Wer sagt was?"];
const H_ITEMS = [10, 5, 7, 8];
const H_MIN = [10, 8, 8, 12];
const hPct = (attempts: Record<string, Attempt>, s: number, t: number) => pct(attempts[`H-${s}-${t}`]);
export const bestHPart = (attempts: Record<string, Attempt>, teil: number) => { let b = 0; for (let s = 2; s <= 20; s++) b = Math.max(b, hPct(attempts, s, teil)); return b; };
export const nextHSetFor = (attempts: Record<string, Attempt>, teil: number) => {
  for (let s = 2; s <= 20; s++) if (!attempts[`H-${s}-${teil}`]?.done) return s;
  let w = 2, ws = 2;
  for (let s = 2; s <= 20; s++) { const p = hPct(attempts, s, teil); if (p < ws) { ws = p; w = s; } }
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
  let s3set = 2; for (let s = 2; s <= 20; s++) if (!full(s)) { s3set = s; break; }
  const s3done = Array.from({ length: 19 }, (_, i) => i + 2).filter((s) => full(s) && fullPts(s) >= PASS).length >= 2;
  units.push({ id: "h3", stufe: 3, title: "Ganzes Hören, 40 Minuten", sub: "Zweimal 60 Punkte schaffen", done: s3done, locked: !s2, lockReason: "Öffnet sich nach Stufe 2", href: `/pruefungen/${s3set}/`, minutes: 40 });
  const g = full(1) && fullPts(1) >= PASS;
  units.push({ id: "h4", stufe: 4, title: "Generalprobe: Modellsatz", sub: "Offizieller Satz mit Originalton, alle 4 Teile", done: g, locked: !s3done, lockReason: "Öffnet sich nach Stufe 3", href: "/pruefungen/1/", minutes: 40 });
  return units;
}

/** Hören readiness in ÖSD points: best result per Teil, weighted by item count. */
export function hoerenPoints(attempts: Record<string, Attempt>) {
  let any = false, c = 0;
  H_ITEMS.forEach((n, i) => {
    let best = 0;
    for (let s = 1; s <= 20; s++) { const a = attempts[`H-${s}-${i + 1}`]; if (a?.done && a.total) { any = true; best = Math.max(best, a.correct / a.total); } }
    c += best * n;
  });
  return any ? points30(c) : null;
}
