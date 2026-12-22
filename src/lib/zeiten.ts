// Präteritum and Perfekt for every verb in konj.ts, with one Perfekt sentence each.
// Sentence: {x} marks the helper verb, [x] marks the Partizip II.
import { VERBS, type KVerb, type Q } from "./konj";

export type Zeit = { verb: KVerb; praet: string; part: string; sein: boolean; de: string; en: string; praetOdd: boolean; partOdd: boolean };
const D: Record<string, [string, string, string]> = {
  lernen: ["lernte", "Ich {habe} gestern neue Wörter [gelernt].", "I learned new words yesterday."],
  machen: ["machte", "Ich {habe} die Hausaufgaben [gemacht].", "I did the homework."],
  wohnen: ["wohnte", "Ich {habe} früher in Dhaka [gewohnt].", "I used to live in Dhaka."],
  spielen: ["spielte", "Ich {habe} mit den Kindern [gespielt].", "I played with the children."],
  kaufen: ["kaufte", "Ich {habe} ein Geschenk [gekauft].", "I bought a present."],
  fragen: ["fragte", "Ich {habe} die Lehrerin [gefragt].", "I asked the teacher."],
  hören: ["hörte", "Ich {habe} im Bus Musik [gehört].", "I listened to music on the bus."],
  sagen: ["sagte", "Ich {habe} die Wahrheit [gesagt].", "I told the truth."],
  suchen: ["suchte", "Ich {habe} meinen Schlüssel [gesucht].", "I looked for my key."],
  kochen: ["kochte", "Ich {habe} am Abend Suppe [gekocht].", "I made soup in the evening."],
  arbeiten: ["arbeitete", "Ich {habe} am Samstag [gearbeitet].", "I worked on Saturday."],
  warten: ["wartete", "Ich {habe} lange auf den Bus [gewartet].", "I waited a long time for the bus."],
  antworten: ["antwortete", "Ich {habe} sofort auf die E-Mail [geantwortet].", "I answered the email right away."],
  kosten: ["kostete", "Das Buch {hat} zehn Euro [gekostet].", "The book cost ten euros."],
  reisen: ["reiste", "Ich {bin} im Sommer nach Italien [gereist].", "I travelled to Italy in the summer."],
  besuchen: ["besuchte", "Ich {habe} meine Großeltern [besucht].", "I visited my grandparents."],
  bezahlen: ["bezahlte", "Ich {habe} die Rechnung [bezahlt].", "I paid the bill."],
  erklären: ["erklärte", "Ich {habe} ihm den Weg [erklärt].", "I explained the way to him."],
  erzählen: ["erzählte", "Ich {habe} eine lustige Geschichte [erzählt].", "I told a funny story."],
  brauchen: ["brauchte", "Ich {habe} viel Zeit [gebraucht].", "I needed a lot of time."],
  verkaufen: ["verkaufte", "Ich {habe} mein altes Fahrrad [verkauft].", "I sold my old bicycle."],
  leben: ["lebte", "Ich {habe} drei Jahre im Ausland [gelebt].", "I lived abroad for three years."],
  sein: ["war", "Ich {bin} schon einmal in Wien [gewesen].", "I have been to Vienna before."],
  haben: ["hatte", "Ich {habe} keine Zeit [gehabt].", "I had no time."],
  gehen: ["ging", "Ich {bin} zu Fuß zur Schule [gegangen].", "I walked to school."],
  kommen: ["kam", "Ich {bin} zu spät [gekommen].", "I came too late."],
  fahren: ["fuhr", "Ich {bin} mit dem Zug nach Wien [gefahren].", "I went to Vienna by train."],
  schlafen: ["schlief", "Ich {habe} heute gut [geschlafen].", "I slept well today."],
  essen: ["aß", "Ich {habe} zu Mittag Fisch [gegessen].", "I had fish for lunch."],
  lesen: ["las", "Ich {habe} den ganzen Artikel [gelesen].", "I read the whole article."],
  sehen: ["sah", "Ich {habe} einen guten Film [gesehen].", "I saw a good film."],
  sprechen: ["sprach", "Ich {habe} mit dem Chef [gesprochen].", "I spoke to the boss."],
  nehmen: ["nahm", "Ich {habe} den letzten Bus [genommen].", "I took the last bus."],
  geben: ["gab", "Ich {habe} ihr meine Nummer [gegeben].", "I gave her my number."],
  helfen: ["half", "Ich {habe} meiner Mutter [geholfen].", "I helped my mother."],
  treffen: ["traf", "Ich {habe} am Freitag Freunde [getroffen].", "I met friends on Friday."],
  vergessen: ["vergaß", "Ich {habe} den Termin [vergessen].", "I forgot the appointment."],
  finden: ["fand", "Ich {habe} eine Wohnung [gefunden].", "I found a flat."],
  bleiben: ["blieb", "Ich {bin} am Sonntag zu Hause [geblieben].", "I stayed at home on Sunday."],
  schreiben: ["schrieb", "Ich {habe} eine lange E-Mail [geschrieben].", "I wrote a long email."],
  trinken: ["trank", "Ich {habe} zwei Tassen Kaffee [getrunken].", "I drank two cups of coffee."],
  laufen: ["lief", "Ich {bin} durch den Park [gelaufen].", "I ran through the park."],
  bringen: ["brachte", "Ich {habe} die Kinder zur Schule [gebracht].", "I took the children to school."],
  aufstehen: ["stand", "Ich {bin} um sechs Uhr [aufgestanden].", "I got up at six o'clock."],
  einkaufen: ["kaufte", "Ich {habe} im Supermarkt [eingekauft].", "I did the shopping at the supermarket."],
  anrufen: ["rief", "Ich {habe} meinen Bruder [angerufen].", "I called my brother."],
  aufräumen: ["räumte", "Ich {habe} mein Zimmer [aufgeräumt].", "I tidied my room."],
  mitkommen: ["kam", "Ich {bin} gern [mitgekommen].", "I was happy to come along."],
  fernsehen: ["sah", "Ich {habe} den ganzen Abend [ferngesehen].", "I watched TV all evening."],
  anfangen: ["fing", "Ich {habe} im Mai mit dem Kurs [angefangen].", "I started the course in May."],
  aufmachen: ["machte", "Ich {habe} das Fenster [aufgemacht].", "I opened the window."],
  zumachen: ["machte", "Ich {habe} die Tür [zugemacht].", "I closed the door."],
  einladen: ["lud", "Ich {habe} zwanzig Gäste [eingeladen].", "I invited twenty guests."],
  abholen: ["holte", "Ich {habe} das Paket bei der Post [abgeholt].", "I picked up the parcel at the post office."],
  mitbringen: ["brachte", "Ich {habe} einen Kuchen [mitgebracht].", "I brought a cake along."],
  aufwachen: ["wachte", "Ich {bin} heute früh [aufgewacht].", "I woke up early today."],
  ausgehen: ["ging", "Ich {bin} am Samstag mit Freunden [ausgegangen].", "I went out with friends on Saturday."],
  zurückkommen: ["kam", "Ich {bin} gestern aus dem Urlaub [zurückgekommen].", "I came back from holiday yesterday."],
  vorbereiten: ["bereitete", "Ich {habe} die Präsentation gut [vorbereitet].", "I prepared the presentation well."],
  teilnehmen: ["nahm", "Ich {habe} an einem Kurs [teilgenommen].", "I took part in a course."],
  vorstellen: ["stellte", "Ich {habe} meine Kollegin [vorgestellt].", "I introduced my colleague."],
  einschlafen: ["schlief", "Ich {bin} vor dem Fernseher [eingeschlafen].", "I fell asleep in front of the TV."],
  abfahren: ["fuhr", "Der Zug {ist} pünktlich [abgefahren].", "The train left on time."],
  können: ["konnte", "Das Lied {habe} ich früher gut [gekonnt].", "I used to know the song well."],
  müssen: ["musste", "Ich {habe} schnell nach Hause [gemusst].", "I had to go home quickly."],
  wollen: ["wollte", "Das {habe} ich nicht [gewollt].", "I did not want that."],
  sollen: ["sollte", "Das {habe} ich nicht [gesollt].", "I was not supposed to do that."],
  dürfen: ["durfte", "Das {habe} ich als Kind nicht [gedurft].", "I was not allowed to do that as a child."],
  mögen: ["mochte", "Ich {habe} die Schule immer [gemocht].", "I always liked school."],
  wissen: ["wusste", "Das {habe} ich nicht [gewusst].", "I did not know that."],
  werden: ["wurde", "Ich {bin} im Winter krank [geworden].", "I got ill in the winter."],
};

const NOGE = /^(be|er|ver|ent|zer)/;
const base = (v: KVerb) => (v.prefix ? v.inf.slice(v.prefix.length) : v.inf);
const stem = (v: KVerb) => base(v).slice(0, -2);
const needsE = (st: string) => /[td]$/.test(st) || /[bcdfgkpt][mn]$/.test(st);
/** What the regular pattern would give: kauf-te, ein-ge-kauf-t. */
const regPraet = (v: KVerb) => stem(v) + (needsE(stem(v)) ? "ete" : "te");
const regPart = (v: KVerb) => (v.prefix ?? "") + (NOGE.test(base(v)) ? "" : "ge") + stem(v) + (needsE(stem(v)) ? "et" : "t");

export const ZEITEN: Zeit[] = VERBS.map((v) => {
  const [praet, de, en] = D[v.inf];
  const part = /\[(.+)\]/.exec(de)![1], aux = /\{(.+)\}/.exec(de)![1];
  return { verb: v, praet, part, sein: aux === "bin" || aux === "ist", de, en, praetOdd: praet !== regPraet(v), partOdd: part !== regPart(v) };
});
export const plain = (s: string) => s.replace(/[{}[\]]/g, "");
export type Person = "ich" | "er";
/** Forms for ich or er/sie/es. The Präteritum form is the same for both. */
export const formsOf = (z: Zeit, p: Person) => {
  const tail = z.verb.prefix ? ` … ${z.verb.prefix}` : "";
  return { praes: z.verb.forms[p === "ich" ? 0 : 2] + tail, praesOdd: p === "er" ? z.verb.forms[2] !== stem(z.verb) + (needsE(stem(z.verb)) ? "et" : "t") : z.verb.forms[0] !== stem(z.verb) + "e", praet: z.praet + tail, aux: p === "ich" ? (z.sein ? "bin" : "habe") : z.sein ? "ist" : "hat", part: z.part };
};

export type ZFilter = "alle" | "regel" | "unregel" | "trennbar" | "sein" | "modal";
export const ZFILTERS: { id: ZFilter; de: string }[] = [
  { id: "alle", de: "Alle" }, { id: "unregel", de: "Unregelmäßig" }, { id: "sein", de: "Mit „sein“" }, { id: "regel", de: "Regelmäßig" }, { id: "trennbar", de: "Trennbar" }, { id: "modal", de: "Modalverben" },
];
export const filterZ = (f: ZFilter) => ZEITEN.filter((z) => f === "alle" || (f === "regel" ? !z.praetOdd && !z.partOdd : f === "unregel" ? z.praetOdd || z.partOdd : f === "sein" ? z.sein : z.verb.cat === f));

export const ZRULES: { de: string; en: string; ex: string[] }[] = [
  { de: "Wann welche Zeit? Beim Sprechen und in persönlichen E-Mails nimmst du meistens das Perfekt. In Berichten und Geschichten steht oft das Präteritum. Bei sein, haben und Modalverben ist das Präteritum auch beim Sprechen normal.", en: "Which tense? Use the Perfekt for speaking and personal emails. Reports and stories often use the Präteritum. With sein, haben and modal verbs the Präteritum is normal in speech too.", ex: ["Gestern habe ich gearbeitet. Ich war müde und musste früh schlafen."] },
  { de: "haben oder sein? Die meisten Verben brauchen „haben“. „sein“ steht bei Bewegung von A nach B (gehen, fahren), bei einem neuen Zustand (aufwachen, werden) und immer bei sein und bleiben.", en: "haben or sein? Most verbs take haben. Use sein for movement from A to B, for a change of state, and always for sein and bleiben.", ex: ["Ich bin nach Wien gefahren.", "Ich bin aufgewacht.", "Ich bin zu Hause geblieben."] },
  { de: "Partizip II regelmäßig: ge + Stamm + (e)t. Unregelmäßig: meistens ge + Stamm + en, oft mit anderem Vokal. Diese Formen lernst du am besten zusammen mit dem Verb.", en: "Regular participle: ge + stem + (e)t. Irregular: mostly ge + stem + en, often with another vowel. Learn these together with the verb.", ex: ["machen → gemacht, arbeiten → gearbeitet", "trinken → getrunken, schreiben → geschrieben"] },
  { de: "Ohne ge-: Verben mit be-, er-, ver-, ent-, zer- und Verben auf -ieren.", en: "No ge-: verbs with be-, er-, ver-, ent-, zer- and verbs ending in -ieren.", ex: ["verkaufen → verkauft (nicht: geverkauft)", "besuchen → besucht", "telefonieren → telefoniert"] },
  { de: "Trennbare Verben: „ge“ steht zwischen Vorsilbe und Verb.", en: "Separable verbs: ge goes between the prefix and the verb.", ex: ["einkaufen → eingekauft", "aufstehen → aufgestanden"] },
  { de: "Präteritum: ich und er/sie/es haben die gleiche Form. Danach: du -st, wir und sie/Sie -(e)n, ihr -t.", en: "Präteritum: ich and er/sie/es share one form. Then du -st, wir and sie/Sie -(e)n, ihr -t.", ex: ["ich ging, du gingst, er ging, wir gingen, ihr gingt, sie gingen"] },
  { de: "Modalverben mit einem zweiten Verb: Nimm das Präteritum. Das Perfekt mit „gekonnt“ oder „gemusst“ steht nur ohne zweites Verb.", en: "Modal verb plus a second verb: use the Präteritum. The Perfekt with gekonnt or gemusst is only used without a second verb.", ex: ["Ich musste gestern arbeiten."] },
  { de: "In Österreich hörst du bei sitzen, stehen und liegen „sein“, in Deutschland meistens „haben“. Beides ist richtig.", en: "In Austria sitzen, stehen and liegen take sein, in Germany mostly haben. Both are correct.", ex: ["Ich bin gesessen. / Ich habe gesessen."] },
];

export type ZKind = "haben-sein" | "partizip" | "praeteritum";
export const ZQUIZ: { id: ZKind; de: string; en: string; ask: [string, string] }[] = [
  { id: "haben-sein", de: "haben oder sein?", en: "Which helper verb?", ask: ["Wähle das richtige Hilfsverb für den Satz im Perfekt.", "Choose the right helper verb for the Perfekt sentence."] },
  { id: "partizip", de: "Partizip II", en: "Past participle", ask: ["Wähle das richtige Partizip für den Satz im Perfekt.", "Choose the right participle for the Perfekt sentence."] },
  { id: "praeteritum", de: "Präteritum", en: "Simple past", ask: ["Wähle die richtige Form im Präteritum.", "Choose the right simple-past form."] },
];
const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const MOVE = new Set(["gehen", "kommen", "fahren", "laufen", "reisen", "mitkommen", "ausgehen", "zurückkommen", "abfahren"]);
const whyAux = (z: Zeit): [string, string] => {
  const i = z.verb.inf;
  if (i === "sein" || i === "bleiben") return ["„sein“ und „bleiben“ bilden das Perfekt immer mit „sein“.", "sein and bleiben always take sein."];
  if (z.sein) return MOVE.has(i) ? [`${i}: Bewegung von A nach B, also „sein“.`, "Movement from A to B takes sein."] : [`${i}: ein neuer Zustand beginnt, also „sein“.`, "A change of state takes sein."];
  return [`Die meisten Verben bilden das Perfekt mit „haben“, auch „${i}“.`, `Most verbs take haben, and so does ${i}.`];
};
const whyPart = (z: Zeit): [string, string] => {
  const noGe = NOGE.test(base(z.verb));
  if (z.partOdd) return [`Unregelmäßig: ${z.verb.inf} → ${z.part}.${noGe ? " Mit dieser Vorsilbe steht kein „ge“." : ""} Diese Form musst du lernen.`, "Irregular. Learn this form by heart."];
  if (noGe) return [`Kein „ge“ bei Verben mit be-, er-, ver-, ent-, zer-: ${z.verb.inf} → ${z.part}.`, "No ge- after be-, er-, ver-, ent-, zer-."];
  if (z.verb.prefix) return [`Trennbar: „ge“ steht zwischen Vorsilbe und Verb → ${z.part}.`, "Separable: ge goes between the prefix and the verb."];
  return [`Regelmäßig: ge + Stamm + (e)t → ${z.part}.`, "Regular: ge + stem + (e)t."];
};
const partWrong = (z: Zeit): string[] => {
  const v = z.verb, pre = v.prefix ?? "", st = stem(v), t = needsE(st) ? "et" : "t";
  if (v.inf === "sein") return ["geseint", "gewaren", "geseien"];
  if (NOGE.test(base(v))) return [`${pre}ge${st}${t}`, `${pre}ge${st}en`, regPart(v), v.inf];
  const root = z.praet.replace(/t?e$/, "");
  return z.partOdd ? [regPart(v), `${pre}ge${root}en`, `${pre}${st}${t}`, `${pre}ge${st}en`] : [`${pre}ge${st}en`, `${pre}${st}${t}`, pre ? `ge${pre}${st}${t}` : `ge${z.praet}`];
};
const praetWrong = (z: Zeit): string[] => {
  const v = z.verb, st = stem(v), er = v.forms[2];
  // "ladete" exists as an old variant of "lud", so it is not offered as a wrong answer.
  if (v.inf === "sein") return ["seinte", "bin", "warte"];
  return z.praetOdd ? [...(v.inf === "einladen" ? [] : [regPraet(v)]), z.praet.endsWith("te") ? z.praet.replace(/te$/, "") : `${z.praet}te`, er, v.forms[0]] : [v.forms[0], er, `ge${st}${needsE(st) ? "et" : "t"}`, `${z.praet}te`];
};
/** One tense question. Also used to rebuild a missed question in the Fehlerheft. */
export function buildZ(kind: ZKind, inf: string): Q | null {
  const z = ZEITEN.find((x) => x.verb.inf === inf); if (!z) return null;
  const v = z.verb, miss = `K#${inf}#${kind}`;
  const pickW = (answer: string, w: string[]) => shuffle([answer, ...shuffle([...new Set(w)].filter((x) => x !== answer)).slice(0, 3)]);
  if (kind === "haben-sein") {
    const [a, answer, b] = z.de.split(/[{}]/);
    const options = answer === "hat" || answer === "ist" ? ["hat", "ist"] : ["habe", "bin"];
    return { verb: v, i: 0, pron: "", options, answer, why: whyAux(z).join("\u0001"), miss, gap: [a, plain(b)], en: z.en };
  }
  if (kind === "partizip") {
    const [a, answer, b] = z.de.split(/[[\]]/);
    return { verb: v, i: 0, pron: "", options: pickW(answer, partWrong(z)), answer, why: whyPart(z).join("\u0001"), miss, gap: [plain(a), b], en: z.en };
  }
  const why: [string, string] = z.praetOdd ? [`Unregelmäßig: ${v.inf} → ich/er ${z.praet}${v.prefix ? ` … ${v.prefix}` : ""}.`, "Irregular. ich and er/sie/es share this form."] : [`Regelmäßig: Stamm + (e)te → ${z.praet}${v.prefix ? ` … ${v.prefix}` : ""}.`, "Regular: stem + (e)te."];
  return { verb: v, i: 0, pron: "", options: pickW(z.praet, praetWrong(z)), answer: z.praet, why: why.join("\u0001"), miss, gap: [v.inf === "kosten" ? "es " : "ich ", v.prefix ? ` … ${v.prefix}` : ""] };
}
export function makeZ(kind: ZKind, n = 10): Q[] {
  let pool = shuffle(ZEITEN);
  // Half "sein", half "haben": otherwise always answering "haben" would pass.
  if (kind === "haben-sein") pool = shuffle([...pool.filter((z) => z.sein).slice(0, n / 2), ...pool.filter((z) => !z.sein && z.verb.cat !== "modal").slice(0, n / 2)]);
  return pool.slice(0, n).map((z) => buildZ(kind, z.verb.inf)!);
}
export const isZKind = (s: string): s is ZKind => ZQUIZ.some((q) => q.id === s);
