// Memory tricks shown right after a mistake in the verb quizzes. The explanation says what is right; the trick says how to remember it.
import type { Q } from "./konj";
import { isIrregularForm } from "./konj";
export type Trick = { de: string; en: string; href: string; link: string };
const PRAES = { href: "/bibliothek/tipps/praesens/", link: "Im Rhythmus üben" };
export function trickFor(q: Q, cat: string): Trick {
  if (cat === "haben-sein") return { de: "Denk an ein Bild: Komme ich an einem anderen Ort an oder verändert sich etwas? Dann „sein“. Sonst „haben“. Extra: bleiben, sein, werden, passieren.", en: "Picture it: do I end up somewhere else, or does something change? Then sein. Otherwise haben.", href: "/bibliothek/konjugation/#zeitformen", link: "Regel ansehen" };
  if (cat === "partizip") return q.verb.prefix
    ? { de: `Steck das „ge“ in die Mitte, wie in einem Sandwich: ${q.verb.prefix} + ge + …`, en: "Put ge in the middle, like in a sandwich.", href: "/bibliothek/tipps/vorsilben/", link: "16 kleine Wörter" }
    : { de: "be-, ge-, ent-, er-, ver-, zer- am Anfang oder -ieren am Ende: kein „ge“ dazu. Bei allen anderen kommt „ge“ nach vorne.", en: "No extra ge with be-, ge-, ent-, er-, ver-, zer- or -ieren. All others start with ge.", href: "/bibliothek/tipps/vorsilben/#g4", link: "Vier, die nie weggehen" };
  if (cat === "praeteritum") return { de: "ich und er sind im Präteritum Zwillinge: ich ging, er ging. Ich machte, er machte.", en: "In the Präteritum, ich and er are twins: same form.", href: "/bibliothek/konjugation/#zeitformen", link: "Regel ansehen" };
  const p = q.p ?? 0;
  if (["sein", "haben", "werden", "wissen"].includes(q.verb.inf)) return { de: `Sprich die ganze Reihe dreimal im Takt: ${q.verb.forms.slice(0, 3).join(", ")} … ${q.verb.forms.slice(3).join(", ")}.`, en: "Say the whole row three times with a beat.", href: "/bibliothek/konjugation/", link: "Verb ansehen" };
  if (q.verb.cat === "modal") return { de: `ich und er sind Zwillinge, die Form ist gleich: ich ${q.verb.forms[0]}, er ${q.verb.forms[2]}.`, en: "ich and er are twins: they share one form.", ...PRAES };
  if (isIrregularForm(q.verb, 1) || isIrregularForm(q.verb, 2)) return { de: `Nur du und er/sie/es ändern den Vokal: ${q.verb.forms[1]}, ${q.verb.forms[2]}. Alle anderen bleiben wie der Infinitiv.`, en: "Only du and er/sie/es change the vowel. All others stay like the infinitive.", ...PRAES };
  if (p === 3 || p === 5) return { de: "wir und sie/Sie sind geschenkt: einfach der Infinitiv.", en: "wir and sie/Sie are a gift: just the infinitive.", ...PRAES };
  if (q.verb.forms[1].endsWith("est")) return { de: `Zunge gestolpert? Dann kommt ein „e“ dazu: du ${q.verb.forms[1]}, er ${q.verb.forms[2]}.`, en: "Hard to say? Then add an e.", ...PRAES };
  return { de: "Klopf die Endungen auf den Tisch: -e, -st, -t, -en, -t, -en.", en: "Tap the endings on the table with a beat.", ...PRAES };
}
