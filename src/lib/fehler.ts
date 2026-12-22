"use client";
// Fehlerheft: wrong answers from finished Lesen and Hören parts, minus the ones answered right again.
import type { Attempt } from "./store";
import { VERBS, buildQ } from "./konj";
import { ZQUIZ, buildZ, isZKind } from "./zeiten";
export type Part = [string, Record<string, string>, [number, string, string, string, string[]?][]];
export type Items = Record<string, Part>;
export type Miss = { key: string; part: string; n: number; q: string; code: string; given: string; ev: string; opts: [string, string][]; title: string; at: number; mod: "Lesen" | "Hören" | "Konjugation"; href: string };

let data: Items | null = null; let loading: Promise<Items> | null = null;
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export function loadItems(): Promise<Items> {
  if (data) return Promise.resolve(data);
  if (!loading) loading = fetch(`${base}/content/items.json`).then((r) => r.json()).then((d) => (data = d as Items));
  return loading;
}
/** Options a learner chooses from, as [code, text]. */
export function optionsOf(m: Record<string, string>, o?: string[]): [string, string][] {
  return o ? o.map((t, i) => ["abc"[i], t] as [string, string]) : Object.entries(m);
}
export const show = (m: Record<string, string>, o: string[] | undefined, code: string) => (code ? (o ? o["abc".indexOf(code)] : m[code]) ?? code : "keine Antwort");

export function collect(items: Items, attempts: Record<string, Attempt>, fixed: Record<string, number>, kmiss: Record<string, number> = {}): Miss[] {
  const out: Miss[] = [];
  for (const [key, at] of Object.entries(kmiss)) {
    if ((fixed[key] || 0) >= at) continue;
    const [, inf, p] = key.split("#"); const v = VERBS.find((x) => x.inf === inf); const zk = isZKind(p); const q = v && (zk ? buildZ(p, inf) : buildQ(v, Number(p))); if (!q) continue;
    out.push({ key, part: "K", n: 0, q: q.gap ? `${q.gap[0]}______${q.gap[1]} (${inf})` : `${q.pron} ______ (${inf})`, code: q.answer, given: "", ev: q.why.split("\u0001")[0], opts: q.options.map((o) => [o, o] as [string, string]), title: `${zk ? ZQUIZ.find((x) => x.id === p)!.de : "Verb"} · ${q.verb.en}`, at, mod: "Konjugation", href: `/bibliothek/konjugation/${zk ? "#zeitformen" : ""}` });
  }
  for (const [part, a] of Object.entries(attempts)) {
    if (!a.done || !/^[LH]-\d+-\d+$/.test(part) || !items[part]) continue;
    const [title, m, list] = items[part]; const [mod, set, teil] = part.split("-");
    for (const [n, q, ans, ev, o] of list) {
      const key = `${part}#${n}`; if (fixed[key]) continue;
      const given = a.answers[n] ?? "";
      if (given === ans) continue;
      out.push({ key, part, n, q, code: ans, given, ev, opts: optionsOf(m, o), title: `Satz ${set} · Teil ${teil} · ${title}`, at: a.at, mod: mod === "L" ? "Lesen" : "Hören", href: `/ueben/${mod === "L" ? "lesen" : "hoeren"}/${set}/${teil}/` });
    }
  }
  return out.sort((x, y) => y.at - x.at);
}
