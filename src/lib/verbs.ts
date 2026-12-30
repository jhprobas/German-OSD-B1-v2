// The verb library. Data: data/verbs.json, generated from data/verbs.txt by scripts/verbs.py.
import data from "../../data/verbs.json";

export const VLEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type VLevel = (typeof VLEVELS)[number];
export type Verb = { inf: string; lv: VLevel; en: string; er: string; past: string; p2: string; aux: "haben" | "sein" | "hat/ist"; sep: boolean; refl: boolean; note: string; ex: string; exEn: string };

export const VERBS: Verb[] = (data as (string | number)[][]).map((r) => ({
  inf: String(r[0]), lv: r[1] as VLevel, en: String(r[2]), er: String(r[3]), past: String(r[4]), p2: String(r[5]),
  aux: r[6] as Verb["aux"], sep: !!r[7], refl: !!r[8], note: String(r[9] ?? ""), ex: String(r[10] ?? ""), exEn: String(r[11] ?? ""),
}));

/** er-form with "sich" for reflexive verbs: "er beeilt sich", "er ruht sich aus". */
const withSich = (v: Verb, form: string) => { if (!v.refl) return form; const [first, ...rest] = form.split(" "); return [first, "sich", ...rest].join(" "); };
export const praesens = (v: Verb) => `er ${withSich(v, v.er)}`;
export const praeteritum = (v: Verb) => `er ${withSich(v, v.past)}`;
export const auxForm = (a: Verb["aux"]) => (a === "sein" ? "ist" : a === "haben" ? "hat" : "hat/ist");
export const perfekt = (v: Verb, aux = auxForm(v.aux), p2 = v.p2) => `er ${aux} ${v.refl ? "sich " : ""}${p2}`;

const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
/** A wrong participle that a learner might form: the regular pattern, or the infinitive kept. */
function wrongP2(v: Verb) {
  const plain = v.inf.replace(/^Rad /, ""), stem = plain.replace(/en$|n$/, "");
  const guess = [`ge${stem}t`, `ge${plain}`, `${stem}t`, plain];
  return guess.find((g) => g !== v.p2 && !/^gege/.test(g))!;
}
export type VQ = { v: Verb; options: string[]; answer: string };
/** Perfekt questions for one level. Verbs that take both haben and sein are left out: there is no single right answer. */
export const verbQuiz = (lv: VLevel | "alle", n = 10): VQ[] => shuffle(VERBS.filter((v) => (lv === "alle" || v.lv === lv) && v.aux !== "hat/ist")).slice(0, n).map((v) => {
  const right = auxForm(v.aux), other = right === "ist" ? "hat" : "ist", answer = perfekt(v), bad = wrongP2(v);
  return { v, answer, options: shuffle([answer, perfekt(v, other), perfekt(v, right, bad)]) };
});
