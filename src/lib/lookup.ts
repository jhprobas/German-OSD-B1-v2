"use client";
// Word lookup for tooltips and search. Ported from 1.x: inflections, participles, compounds.
type Entry = [string, string, string[], string, string?]; // base, article, meanings, level, dictionary key (when found directly)
type Data = { words: Record<string, Entry>; fw: Record<string, string[]>; lessonOf: Record<string, string> };
let data: Data | null = null;
let loading: Promise<Data> | null = null;
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function loadLookup(): Promise<Data> {
  if (data) return Promise.resolve(data);
  if (!loading) loading = fetch(`${base}/content/lookup.json`).then((r) => r.json()).then((d) => (data = d as Data));
  return loading;
}
export const lookupReady = () => data;

const SEP = ["an", "auf", "aus", "ein", "mit", "vor", "zu", "ab", "zurück", "weg", "nach", "her", "hin", "los", "fest", "dabei", "um", "durch", "über", "unter", "zusammen", "vorbei", "weiter", "fern", "kennen", "statt", "teil", "dar", "bei"];

function look0(d: Data, w: string): Entry | null {
  const k = w.toLowerCase(); const tr = [k];
  ["en", "n", "e", "es", "s", "er", "em", "st", "t", "te", "ten", "et", "est", "ern"].forEach((x) => { if (k.length > x.length + 2 && k.endsWith(x)) tr.push(k.slice(0, -x.length)); });
  tr.slice().forEach((t) => tr.push(t + "en", t + "n", t + "e"));
  if (k.startsWith("ge") && k.length > 5) { const r = k.slice(2); tr.push(r, r.replace(/t$/, "en")); }
  tr.slice().forEach((t) => { const m = t.match(/^(.*)ä(.*)$/); if (m) tr.push(m[1] + "a" + m[2]); });
  for (const t of tr) { const w = d.words[t]; if (w) return [w[0], w[1], w[2], w[3], t]; }
  if (d.fw[k]) return [k, "", d.fw[k], "A1"];
  return null;
}
export function look(w: string): Entry | null {
  const d = data; if (!d) return null;
  const r = look0(d, w); if (r) return r;
  const k = w.toLowerCase().replace(/^-+|-+$/g, "");
  if (k.length < 4) return /^[A-ZÄÖÜ][a-zäöü]+$/.test(w) ? [w, "", ["name or short form"], "–"] : null;
  for (const p of SEP) {
    if (k.startsWith(p + "ge") && k.length > p.length + 4) {
      const st = k.slice(p.length + 2);
      for (const c of [st, st.replace(/(e|en|er|es|em)$/, "")]) { const x = look0(d, p + c.replace(/(t|et|en)$/, "") + "en") || look0(d, p + c); if (x) return x; }
    }
    if (k.startsWith(p + "zu") && k.length > p.length + 4) { const x = look0(d, p + k.slice(p.length + 2)); if (x) return x; }
  }
  if (k.includes("-")) { const parts = k.split("-").filter(Boolean); const last = look0(d, parts[parts.length - 1]); if (last) { const first = look0(d, parts[0]); return [w, last[1], [(first ? first[2][0] + " + " : "") + last[2][0], ...last[2].slice(1, 2)], last[3]]; } }
  for (let i = 3; i <= k.length - 3; i++) {
    const tail = k.slice(i); const T = look0(d, tail); if (!T) continue;
    const head = k.slice(0, i); let H: Entry | null = null;
    for (const h of [head, head.replace(/s$/, ""), head.replace(/(en|n|e|es|er)$/, ""), head + "e", head + "en"]) if (h.length >= 2 && (H = look0(d, h))) break;
    if (H) return [w, T[1], [H[2][0] + " + " + T[2][0], ...T[2].slice(1, 2)], T[3]];
    if (tail.length >= 4) return [w, T[1], ["… " + T[2][0] + " (compound)"], T[3]];
  }
  if (/^[A-ZÄÖÜ]/.test(w)) return [w, "", ["name or special word"], "–"];
  return null;
}
export const lessonOf = (key: string) => data?.lessonOf[key];

/** Example sentences [de, en][] and synonyms [de, en][] for a dictionary key, loaded per first letter. */
export type Extra = [[string, string][], [string, string][]];
const shards: Record<string, Promise<Record<string, Extra>>> = {};
const shardOf = (k: string) => (/^[a-zäöüß]/.test(k[0]) ? k[0].replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss") : "_");
export function loadExtra(key: string): Promise<Extra | null> {
  const s = shardOf(key);
  shards[s] ||= fetch(`${base}/content/ex/${s}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return shards[s].then((d) => d[key] ?? null);
}
