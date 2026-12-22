// Präsens-Konjugation: regular, irregular, separable and modal verbs, with rules. Präteritum and Perfekt: zeiten.ts.
// Forms order: ich, du, er/sie/es, wir, ihr, sie/Sie.
export type KCat = "regular" | "irregular" | "trennbar" | "modal";
export type KVerb = { inf: string; en: string; cat: KCat; forms: string[]; prefix?: string; note?: string };
export const PRON = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"] as const;
export const CATS: { id: KCat | "alle"; de: string; en: string }[] = [
  { id: "alle", de: "Alle Verben", en: "All verbs" },
  { id: "regular", de: "Regelmäßig", en: "Regular" },
  { id: "irregular", de: "Unregelmäßig", en: "Irregular" },
  { id: "trennbar", de: "Trennbar", en: "Separable" },
  { id: "modal", de: "Modalverben", en: "Modal verbs" },
];

/** Regular endings. e: insert an "e" (arbeitest); s: stem ends in s/ß/x/z, du takes -t (reist). */
const reg = (inf: string, e = false): string[] => {
  const st = inf.slice(0, -2), s = /[sßxz]$/.test(st);
  return [st + "e", st + (e ? "est" : s ? "t" : "st"), st + (e ? "et" : "t"), inf, st + (e ? "et" : "t"), inf];
};
/** Stem-change verbs: only du and er/sie/es differ. ihrE: ihr takes -et (findet). */
const irr = (inf: string, du: string, er: string, ihrE = false): string[] => {
  const st = inf.slice(0, -2);
  return [st + "e", du, er, inf, st + (ihrE ? "et" : "t"), inf];
};

const R: [string, string, boolean?][] = [
  ["lernen", "to learn"], ["machen", "to do, make"], ["wohnen", "to live"], ["spielen", "to play"], ["kaufen", "to buy"], ["fragen", "to ask"], ["hören", "to hear"],
  ["sagen", "to say"], ["suchen", "to look for"], ["kochen", "to cook"], ["arbeiten", "to work", true], ["warten", "to wait", true], ["antworten", "to answer", true],
  ["kosten", "to cost", true], ["reisen", "to travel"], ["besuchen", "to visit"], ["bezahlen", "to pay"], ["erklären", "to explain"], ["erzählen", "to tell"], ["brauchen", "to need"],
  ["verkaufen", "to sell"], ["leben", "to live, be alive"],
];
const I: [string, string, string, string, boolean?][] = [
  ["gehen", "to go", "gehst", "geht"], ["kommen", "to come", "kommst", "kommt"], ["fahren", "to drive, go", "fährst", "fährt"], ["schlafen", "to sleep", "schläfst", "schläft"],
  ["essen", "to eat", "isst", "isst"], ["lesen", "to read", "liest", "liest"], ["sehen", "to see", "siehst", "sieht"], ["sprechen", "to speak", "sprichst", "spricht"],
  ["nehmen", "to take", "nimmst", "nimmt"], ["geben", "to give", "gibst", "gibt"], ["helfen", "to help", "hilfst", "hilft"], ["treffen", "to meet", "triffst", "trifft"],
  ["vergessen", "to forget", "vergisst", "vergisst"], ["finden", "to find", "findest", "findet", true], ["bleiben", "to stay", "bleibst", "bleibt"], ["schreiben", "to write", "schreibst", "schreibt"],
  ["trinken", "to drink", "trinkst", "trinkt"], ["laufen", "to run, walk", "läufst", "läuft"],
  ["bringen", "to bring", "bringst", "bringt"],
];
const IRR: KVerb[] = [
  { inf: "sein", en: "to be", cat: "irregular", forms: ["bin", "bist", "ist", "sind", "seid", "sind"], note: "Sonderform" },
  { inf: "haben", en: "to have", cat: "irregular", forms: ["habe", "hast", "hat", "haben", "habt", "haben"], note: "Sonderform" },
  ...I.map(([inf, en, du, er, ihrE]): KVerb => ({ inf, en, cat: "irregular", forms: irr(inf, du, er, ihrE) })),
];
// Separable: [infinitive, prefix, English, du, er, ihr-with-e]; du/er given only if the base verb changes.
const T: [string, string, string, string?, string?, boolean?][] = [
  ["aufstehen", "auf", "to get up"], ["einkaufen", "ein", "to shop"], ["anrufen", "an", "to call"], ["aufräumen", "auf", "to tidy up"], ["mitkommen", "mit", "to come along"],
  ["fernsehen", "fern", "to watch TV", "siehst", "sieht"], ["anfangen", "an", "to begin", "fängst", "fängt"], ["aufmachen", "auf", "to open"], ["zumachen", "zu", "to close"],
  ["einladen", "ein", "to invite", "lädst", "lädt", true], ["abholen", "ab", "to pick up"], ["mitbringen", "mit", "to bring along"], ["aufwachen", "auf", "to wake up"],
  ["ausgehen", "aus", "to go out"], ["zurückkommen", "zurück", "to come back"], ["vorbereiten", "vor", "to prepare", undefined, undefined, true], ["teilnehmen", "teil", "to take part", "nimmst", "nimmt"],
  ["vorstellen", "vor", "to introduce"], ["einschlafen", "ein", "to fall asleep", "schläfst", "schläft"], ["abfahren", "ab", "to depart", "fährst", "fährt"],
];
const trennbar = (inf: string, prefix: string, en: string, du?: string, er?: string, e = false): KVerb => {
  const base = inf.slice(prefix.length), st = base.slice(0, -2), s = /[sßxz]$/.test(st);
  const f = [st + "e", du ?? st + (e ? "est" : s ? "t" : "st"), er ?? st + (e ? "et" : "t"), base, st + (e || inf === "einladen" ? "et" : "t"), base];
  // ihr: einladen → ladet, vorbereiten → bereitet; others plain -t.
  return { inf, en, cat: "trennbar", prefix, forms: f };
};
const MODAL: KVerb[] = [
  { inf: "können", en: "can, to be able to", cat: "modal", forms: ["kann", "kannst", "kann", "können", "könnt", "können"] },
  { inf: "müssen", en: "must, to have to", cat: "modal", forms: ["muss", "musst", "muss", "müssen", "müsst", "müssen"] },
  { inf: "wollen", en: "to want to", cat: "modal", forms: ["will", "willst", "will", "wollen", "wollt", "wollen"] },
  { inf: "sollen", en: "should, supposed to", cat: "modal", forms: ["soll", "sollst", "soll", "sollen", "sollt", "sollen"] },
  { inf: "dürfen", en: "may, to be allowed to", cat: "modal", forms: ["darf", "darfst", "darf", "dürfen", "dürft", "dürfen"] },
  { inf: "mögen", en: "to like", cat: "modal", forms: ["mag", "magst", "mag", "mögen", "mögt", "mögen"] },
  { inf: "wissen", en: "to know (a fact)", cat: "modal", forms: ["weiß", "weißt", "weiß", "wissen", "wisst", "wissen"], note: "kein Modalverb, aber gleiche Form bei ich und er" },
  { inf: "werden", en: "to become; will (future)", cat: "modal", forms: ["werde", "wirst", "wird", "werden", "werdet", "werden"] },
];
export const VERBS: KVerb[] = [
  ...R.map(([inf, en, e]): KVerb => ({ inf, en, cat: "regular", forms: reg(inf, e) })),
  ...IRR,
  ...T.map((t) => trennbar(...t)),
  ...MODAL,
];
export const byCat = (c: KCat | "alle") => (c === "alle" ? VERBS : VERBS.filter((v) => v.cat === c));

/** What the regular pattern would give, to mark the forms that differ. */
export const regularForms = (v: KVerb): string[] => {
  const inf = v.prefix ? v.inf.slice(v.prefix.length) : v.inf;
  const e = /(t|d)$/.test(inf.slice(0, -2)) || /[bcdfgkpt][mn]$/.test(inf.slice(0, -2));
  return reg(inf, e);
};
export const isIrregularForm = (v: KVerb, i: number) => v.forms[i] !== regularForms(v)[i];

/** Display of a form: separable verbs show the prefix at the end. */
export const shown = (v: KVerb, i: number) => (v.prefix ? `${v.forms[i]} … ${v.prefix}` : v.forms[i]);

export type Rule = { id: string; de: string; en: string; body: [string, string]; ex: [string, string][] };
export const RULES: Rule[] = [
  { id: "ende", de: "1. Endungen im Präsens", en: "1. Present-tense endings", body: ["Nimm den Stamm (Infinitiv ohne -en) und hänge die Endung an: -e, -st, -t, -en, -t, -en.", "Take the stem (infinitive without -en) and add the ending: -e, -st, -t, -en, -t, -en."], ex: [["lernen → ich lerne, du lernst, er lernt, wir lernen, ihr lernt, sie lernen", ""], ["Wir und sie/Sie haben immer die Form des Infinitivs.", "Wir and sie/Sie always look like the infinitive."]] },
  { id: "e", de: "2. Zusätzliches „e“", en: "2. Extra “e”", body: ["Endet der Stamm auf -t, -d oder Konsonant + m/n (nicht l, r, h), kommt bei du, er/sie/es und ihr ein „e“ davor.", "If the stem ends in -t, -d, or a consonant + m/n (not l, r, h), add an “e” for du, er/sie/es and ihr."], ex: [["arbeiten → du arbeitest, er arbeitet, ihr arbeitet", ""], ["finden → du findest · öffnen → er öffnet", ""], ["Aber: lernen → du lernst · wohnen → du wohnst", "But: no extra e after l, r, h."]] },
  { id: "s", de: "3. Stamm auf -s, -ß, -x, -z", en: "3. Stems ending in -s, -ß, -x, -z", body: ["Bei du steht nur -t, weil schon ein s-Laut da ist.", "With du only -t is added, because there is already an s-sound."], ex: [["reisen → du reist (nicht: reisst)", ""], ["heißen → du heißt · tanzen → du tanzt", ""]] },
  { id: "vokal", de: "4. Vokalwechsel bei du und er/sie/es", en: "4. Vowel change for du and er/sie/es", body: ["Viele starke Verben ändern den Stammvokal: e → i, e → ie, a → ä, au → äu. Nur bei du und er/sie/es. Bei ich, wir, ihr und sie/Sie bleibt alles normal.", "Many strong verbs change the stem vowel: e → i, e → ie, a → ä, au → äu. Only for du and er/sie/es. Ich, wir, ihr and sie/Sie stay normal."], ex: [["e → i: sprechen → du sprichst, er spricht · geben · helfen · treffen · nehmen (du nimmst)", ""], ["e → ie: lesen → du liest · sehen → du siehst", ""], ["a → ä: fahren → du fährst · schlafen · laufen (au → äu: du läufst)", ""], ["Ohne Wechsel: gehen, kommen, finden, bleiben, schreiben, trinken", "No change in the present tense."]] },
  { id: "sonder", de: "5. Sonderformen: sein, haben, werden, wissen", en: "5. Special forms: sein, haben, werden, wissen", body: ["Diese Verben musst du auswendig lernen. Sie kommen in jedem Text vor.", "Learn these by heart. They appear in every text."], ex: [["sein: bin, bist, ist, sind, seid, sind", ""], ["haben: habe, hast, hat, haben, habt, haben", ""], ["werden: werde, wirst, wird · wissen: weiß, weißt, weiß", ""]] },
  { id: "modal", de: "6. Modalverben", en: "6. Modal verbs", body: ["Bei ich und er/sie/es ist die Form gleich und hat keine Endung. Das zweite Verb steht als Infinitiv am Satzende.", "Ich and er/sie/es have the same form with no ending. The second verb goes to the end as an infinitive."], ex: [["Ich kann gut schwimmen. · Er muss früh aufstehen.", "I can swim well. · He has to get up early."], ["Du darfst hier nicht parken.", "You may not park here."]] },
  { id: "trenn", de: "7. Trennbare Verben", en: "7. Separable verbs", body: ["Im Hauptsatz steht das konjugierte Verb an Position 2, die Vorsilbe am Satzende. Typische Vorsilben: auf-, an-, ab-, ein-, aus-, mit-, vor-, zu-, fern-, teil-, zurück-.", "In a main clause the conjugated verb is in position 2 and the prefix goes to the end. Typical prefixes: auf-, an-, ab-, ein-, aus-, mit-, vor-, zu-, fern-, teil-, zurück-."], ex: [["Ich stehe früh auf.", "I get up early."], ["Der Zug fährt um acht ab.", "The train leaves at eight."], ["Im Nebensatz bleibt das Verb zusammen: …, weil ich früh aufstehe.", "In a subordinate clause the verb stays together."], ["Mit Modalverb: Ich muss früh aufstehen.", ""]] },
  { id: "untrenn", de: "8. Nicht trennbar: be-, ge-, er-, ver-, ent-, zer-", en: "8. Not separable: be-, ge-, er-, ver-, ent-, zer-", body: ["Verben mit diesen Vorsilben trennen sich nie. Sie sehen aus wie trennbare, sind aber normale Verben.", "Verbs with these prefixes never separate. They look like separable ones but behave like normal verbs."], ex: [["besuchen → Ich besuche meine Tante.", "I visit my aunt."], ["verstehen, erklären, erzählen, vergessen, bezahlen", ""], ["vorbereiten ist trennbar: Ich bereite die Prüfung vor.", "But vorbereiten IS separable."]] },
];

export type Q = { verb: KVerb; i: number; pron: string; options: string[]; answer: string; why: string; p?: number; miss?: string; gap?: [string, string]; en?: string };
const PRONQ: [string, number][] = [["ich", 0], ["du", 1], ["er", 2], ["sie (Singular)", 2], ["wir", 3], ["ihr", 4], ["sie (Plural)", 5]];
const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
export const explain = (v: KVerb, i: number): [string, string] => {
  const f = v.forms[i];
  if (v.cat === "modal" && (i === 0 || i === 2)) return [`Modalverben haben bei ich und er/sie/es die gleiche Form, ohne Endung: ${f}.`, "Modal verbs use the same form for ich and er/sie/es, with no ending."];
  if (v.inf === "sein" || v.inf === "haben" || v.inf === "werden" || v.inf === "wissen") return [`${v.inf} hat Sonderformen: ${v.forms.join(", ")}.`, "Special forms. Learn them by heart."];
  if (isIrregularForm(v, i) && (i === 1 || i === 2)) return [`Vokalwechsel bei du und er/sie/es: ${v.inf} → ${v.forms[1]}, ${v.forms[2]}.`, "Vowel change for du and er/sie/es only."];
  if (v.forms[i] === v.inf.slice(v.prefix?.length ?? 0)) return [`Bei wir und sie/Sie ist die Form gleich dem Infinitiv: ${f}.`, "Wir and sie/Sie look like the infinitive."];
  if (i === 1 && f.endsWith("est")) return [`Der Stamm endet auf t, d oder Konsonant + n: zusätzliches „e“ → ${f}.`, "Extra “e” after a stem ending in t, d or consonant + n."];
  if (i === 1 && /[sßxz]t$/.test(f)) return [`Stamm auf s, ß, x, z: bei du nur -t → ${f}.`, "Stem ends in s/ß/x/z: just -t for du."];
  return [`Stamm + Endung: ${f}.`, "Stem + ending."];
};
/** One question for a verb and a pronoun (index into PRONQ). Also used to rebuild a missed question. */
export function buildQ(v: KVerb, p: number): Q | null {
  const [pron, i] = PRONQ[p]; const answer = v.forms[i];
  const base = v.prefix ? v.inf.slice(v.prefix.length) : v.inf;
  const cand = new Set<string>([...regularForms(v), ...v.forms, base]);
  cand.delete(answer);
  const options = shuffle([answer, ...shuffle([...cand]).slice(0, 3)]);
  if (options.length < 3) return null;
  const [de, en] = explain(v, i);
  return { verb: v, i, pron, options, answer, why: de + "\u0001" + en, p };
}
export function makeQuiz(cat: KCat | "alle", n = 10): Q[] {
  const pool = shuffle(byCat(cat)); const out: Q[] = [];
  for (let k = 0; out.length < n; k++) {
    const q = buildQ(pool[k % pool.length], Math.floor(Math.random() * PRONQ.length));
    if (q) out.push(q);
  }
  return out;
}
