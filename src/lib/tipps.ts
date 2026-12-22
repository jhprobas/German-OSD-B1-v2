// Tipps & Tricks: short lessons that explain a pattern instead of single words.
// Add a new tip = add one object to TIPPS (id, cat, sections, quiz). List, page, quiz, score and tests pick it up by themselves.
// *stars* mark the part that is highlighted. ___ is the gap in a quiz sentence. Own texts, written for this app.
export type Cat = "woerter" | "saetze" | "pruefung";
export type Line = { de: string; en: string };
export type Block = { key: string; de: string; en: string; words?: Line[]; examples: Line[]; note?: Line };
export type Section = { tab: string; title: string; titleEn: string; rule?: Line; blocks: Block[] };
export type TQ = { q: string; en?: string; options: string[]; answer: string; why: string; whyEn: string; tab?: number };
export type Tipp = { id: string; cat: Cat; sign: string; title: string; titleEn: string; sub: string; min: number; intro: Line; warn?: Line[]; sections: Section[]; quiz: TQ[]; credit?: string };
export const CATS: { id: Cat; de: string }[] = [{ id: "woerter", de: "Wörter" }, { id: "saetze", de: "Sätze" }, { id: "pruefung", de: "Prüfung" }];

const L = (s: string): Line[] => s.trim().split("\n").map((l) => { const [de, en] = l.split("|").map((x) => x.trim()); return { de, en }; });
/** key | German meaning | English meaning, then word lines, then "=" and example lines. */
const B = (head: string, words: string, examples: string, note?: Line): Block => { const [key, de, en] = head.split("|").map((x) => x.trim()); return { key, de, en, words: words ? L(words) : undefined, examples: L(examples), note }; };
const TRENN: Line = { de: "Diese kleinen Wörter sind betont und trennbar: Ich *stehe* um sechs *auf*. Im Perfekt steht „ge“ in der Mitte: *aufgestanden*.", en: "These little words are stressed and separable: they go to the end of the sentence. In the Perfekt, ge sits in the middle." };

export const TIPPS: Tipp[] = [
  { id: "vorsilben", cat: "woerter", sign: "auf-", title: "16 kleine Wörter, hunderte Verben", titleEn: "16 little words, hundreds of verbs", sub: "Neues Verb? Schau zuerst auf den Anfang.", min: 12,
    intro: { de: "Kennst du „kommen“ und „zurück“? Dann verstehst du auch *zurück*kommen. Der Anfang zeigt oft die Richtung, das Verb die Handlung.", en: "If you know kommen and zurück, you also understand zurückkommen. The beginning often gives the direction, the verb the action." },
    warn: [
      { de: "Das hilft oft, aber nicht immer: *auf*hören heißt „to stop“.", en: "This helps often, not always: aufhören means to stop." },
      { de: "Falscher Freund: *be*kommen = to get, nicht „to become“. „To become“ heißt werden.", en: "False friend: bekommen means to get. To become is werden." },
    ],
    credit: "Idee angeregt durch ein Lernvideo von deutschstoryclub.de. Texte und Beispiele sind eigene.",
    sections: [
      { tab: "auf · zu · an · aus", title: "Auf und zu, an und aus", titleEn: "Open and close, on and off", rule: TRENN, blocks: [
        B("auf | nach oben, offen | up, open", `*auf*stehen|to get up\n*auf*machen|to open\n*auf*wachen|to wake up\n*auf*räumen|to tidy up`, `Ich *stehe* jeden Tag um sechs *auf*.|I get up at six every day.\nHast du dein Zimmer schon *auf*geräumt?|Have you tidied your room yet?`),
        B("zu | geschlossen; zu jemandem hin | closed; towards someone", `*zu*machen|to close\n*zu*hören|to listen\n*zu*schließen|to lock\n*zu*sehen|to watch`, `*Mach* bitte das Fenster *zu*, mir ist kalt.|Please close the window, I'm cold.\nAlle haben der Lehrerin *zu*gehört.|Everyone listened to the teacher.`),
        B("an | eingeschaltet; in Kontakt | on; at, in contact", `*an*machen|to turn on\n*an*rufen|to call someone\n*an*ziehen|to put on (clothes)\n*an*kommen|to arrive`, `Ich *rufe* dich heute Abend *an*.|I'll call you this evening.\nDer Zug ist pünktlich *an*gekommen.|The train arrived on time.`),
        B("aus | hinaus; nicht mehr an | out; off", `*aus*steigen|to get off\n*aus*gehen|to go out\n*aus*machen|to turn off\n*aus*packen|to unpack`, `An der nächsten Haltestelle *steigen* wir *aus*.|We get off at the next stop.\nHast du den Herd *aus*gemacht?|Did you turn off the cooker?`),
      ] },
      { tab: "ein · ab · weg · zurück", title: "Hinein, weg und zurück", titleEn: "In, away and back", rule: TRENN, blocks: [
        B("ein | hinein | in, into", `*ein*steigen|to get on, to get in\n*ein*kaufen|to go shopping\n*ein*laden|to invite\n*ein*packen|to pack`, `Meine Nachbarin *lädt* uns zum Kaffee *ein*.|My neighbour is inviting us for coffee.\nWir haben für das ganze Wochenende *ein*gekauft.|We did the shopping for the whole weekend.`),
        B("ab | weg von einem Ort; nicht mehr dran | off, away from a place", `*ab*fahren|to leave, to depart\n*ab*holen|to pick up\n*ab*schalten|to switch off\n*ab*nehmen|to take off; to lose weight`, `Der Bus *fährt* in fünf Minuten *ab*.|The bus leaves in five minutes.\nIch habe das Paket bei der Post *ab*geholt.|I picked up the parcel at the post office.`),
        B("weg | nicht mehr hier | away", `*weg*werfen|to throw away\n*weg*gehen|to go away\n*weg*fahren|to go away (on a trip)\n*weg*nehmen|to take away`, `*Wirf* die Quittung nicht *weg*!|Don't throw the receipt away!\nÜber Neujahr sind wir *weg*gefahren.|We went away over New Year.`),
        B("zurück | wieder dorthin, wo man vorher war | back", `*zurück*kommen|to come back\n*zurück*rufen|to call back\n*zurück*geben|to give back\n*zurück*fahren|to drive back`, `Wann *kommst* du aus dem Urlaub *zurück*?|When are you coming back from your holiday?\nIch habe die Bücher schon *zurück*gegeben.|I have already returned the books.`),
      ] },
      { tab: "mit · vor · nach · los", title: "Mit Menschen und mit Zeit", titleEn: "With people and with time", rule: TRENN, blocks: [
        B("mit | zusammen | with, along", `*mit*kommen|to come along\n*mit*bringen|to bring along\n*mit*nehmen|to take along\n*mit*machen|to join in`, `*Bringst* du einen Salat *mit*?|Will you bring a salad?\nSie hat ihren Regenschirm nicht *mit*genommen.|She didn't take her umbrella with her.`),
        B("vor | vorher; vor anderen Leuten | before; in front of people", `*vor*bereiten|to prepare\n*vor*stellen|to introduce\n*vor*lesen|to read aloud\n*vor*haben|to have planned`, `Ich *bereite* mich auf die Prüfung *vor*.|I'm preparing for the exam.\nWas *hast* du am Wochenende *vor*?|What are your plans for the weekend?`, { de: "Achtung: vorbereiten hat kein „ge“: Ich habe alles vorbereitet.", en: "Careful: vorbereiten takes no ge in the Perfekt." }),
        B("nach | danach; noch einmal genau | after; again, to check", `*nach*denken|to think about something\n*nach*sprechen|to repeat after someone\n*nach*fragen|to ask again, to enquire\n*nach*schauen|to check`, `Ich *denke* über dein Angebot *nach*.|I'm thinking about your offer.\nEr hat im Wörterbuch *nach*geschaut.|He checked in the dictionary.`),
        B("los | Start; frei | start; free", `*los*gehen|to set off, to start\n*los*fahren|to drive off\n*los*laufen|to start running\n*los*lassen|to let go`, `Morgen *fahren* wir um sieben *los*.|Tomorrow we set off at seven.\nWann *geht* der Film *los*?|When does the film start?`),
      ] },
      { tab: "be · ent · zer · er", title: "Vier, die nie weggehen", titleEn: "Four that never split", rule: { de: "Diese vier sind nicht betont und nicht trennbar: Ich *be*zahle. Im Perfekt gibt es kein „ge“: Ich habe *be*zahlt. Genauso: ver-, ge-, emp-, miss-.", en: "These four are unstressed and never split. There is no ge in the Perfekt. The same goes for ver-, ge-, emp-, miss-." }, blocks: [
        B("be | direkt zu einer Person oder Sache | straight to a person or thing", `*be*suchen|to visit\n*be*zahlen|to pay\n*be*stellen|to order\n*be*antworten|to answer`, `Ich *be*antworte deine Frage.|I'm answering your question.\nSie hat gestern ihre Tante *be*sucht.|She visited her aunt yesterday.`, { de: "Vergleiche: Ich antworte *auf* deine Frage. Mit „be“ brauchst du kein „auf“.", en: "Compare: antworten needs auf, beantworten does not." }),
        B("ent | weg, wie „un-“ | away, un-", `*ent*decken|to discover\n*ent*fernen|to remove\n*ent*kommen|to escape\nsich *ent*spannen|to relax`, `Am Sonntag *ent*spanne ich mich.|On Sunday I relax.\nWir haben ein kleines Café *ent*deckt.|We discovered a little café.`),
        B("zer | kaputt, in Stücke | into pieces", `*zer*brechen|to break into pieces\n*zer*reißen|to tear up\n*zer*stören|to destroy\n*zer*schneiden|to cut up`, `Die Vase ist *zer*brochen.|The vase has broken.\nDer Sturm hat viele Dächer *zer*stört.|The storm destroyed many roofs.`),
        B("er | bis zum Ergebnis | until there is a result", `*er*reichen|to reach, to catch\n*er*klären|to explain\n*er*kennen|to recognise\n*er*zählen|to tell (a story)`, `Meine Kollegin *er*klärt mir das Programm.|My colleague is explaining the program to me.\nWir haben den Zug noch *er*reicht.|We just managed to catch the train.`),
      ] },
    ],
    quiz: [
      { tab: 0, q: "Ich stehe jeden Morgen um sechs ___.", en: "to get up", options: ["auf", "zu", "aus"], answer: "auf", why: "aufstehen: auf = nach oben", whyEn: "I get up at six every morning." },
      { tab: 0, q: "Mach bitte die Tür ___, es ist laut draußen.", en: "to close", options: ["zu", "an", "ein"], answer: "zu", why: "zumachen: zu = geschlossen", whyEn: "Please close the door, it's loud outside." },
      { tab: 0, q: "Kannst du das Licht ___machen? Ich sehe nichts.", en: "to turn on", options: ["an", "aus", "zu"], answer: "an", why: "anmachen: an = eingeschaltet", whyEn: "Can you turn on the light? I can't see anything." },
      { tab: 0, q: "Hier müssen wir ___steigen, wir sind da.", en: "to get off", options: ["aus", "ein", "auf"], answer: "aus", why: "aussteigen: aus = hinaus", whyEn: "We have to get off here, we've arrived." },
      { tab: 0, q: "Ich bin heute spät ___.", en: "got up", options: ["aufgestanden", "geaufstanden", "aufstanden"], answer: "aufgestanden", why: "Trennbar: „ge“ steht in der Mitte.", whyEn: "Separable verb: ge goes in the middle." },
      { tab: 1, q: "Meine Schwester hat Geburtstag und lädt uns alle ___.", en: "to invite", options: ["ein", "ab", "aus"], answer: "ein", why: "einladen: ein = hinein", whyEn: "It's my sister's birthday and she is inviting us all." },
      { tab: 1, q: "Ich hole dich um acht vom Bahnhof ___.", en: "to pick up", options: ["ab", "weg", "ein"], answer: "ab", why: "abholen: ab = weg von einem Ort", whyEn: "I'll pick you up from the station at eight." },
      { tab: 1, q: "Die Milch ist schlecht. Wirf sie bitte ___.", en: "to throw away", options: ["weg", "ab", "ein"], answer: "weg", why: "wegwerfen: weg = nicht mehr hier", whyEn: "The milk has gone off. Please throw it away." },
      { tab: 1, q: "Ich kann gerade nicht sprechen. Ich rufe dich später ___.", en: "to call back", options: ["zurück", "weg", "ein"], answer: "zurück", why: "zurückrufen: zurück = back", whyEn: "I can't talk right now. I'll call you back later." },
      { tab: 2, q: "Wir gehen ins Kino. Kommst du ___?", en: "to come along", options: ["mit", "los", "vor"], answer: "mit", why: "mitkommen: mit = zusammen", whyEn: "We're going to the cinema. Are you coming along?" },
      { tab: 2, q: "Darf ich mich ___stellen? Ich heiße Amina.", en: "to introduce", options: ["vor", "nach", "mit"], answer: "vor", why: "vorstellen: vor = vor anderen Leuten", whyEn: "May I introduce myself? My name is Amina." },
      { tab: 2, q: "Das ist viel Geld. Ich muss darüber ___denken.", en: "to think about", options: ["nach", "mit", "los"], answer: "nach", why: "nachdenken: noch einmal genau denken", whyEn: "That's a lot of money. I have to think about it." },
      { tab: 2, q: "Es ist schon spät. Wir müssen jetzt ___fahren.", en: "to set off", options: ["los", "nach", "zu"], answer: "los", why: "losfahren: los = Start", whyEn: "It's late. We have to set off now." },
      { tab: 3, q: "Wir möchten bitte ___zahlen.", en: "to pay", options: ["be", "er", "zer"], answer: "be", why: "bezahlen: direkt eine Sache", whyEn: "We'd like to pay, please." },
      { tab: 3, q: "Das Glas ist auf den Boden gefallen und ___brochen.", en: "broken into pieces", options: ["zer", "be", "ent"], answer: "zer", why: "zerbrechen: zer = in Stücke", whyEn: "The glass fell on the floor and broke." },
      { tab: 3, q: "Kannst du mir diese Regel ___klären?", en: "to explain", options: ["er", "be", "ent"], answer: "er", why: "erklären: klar machen, bis man es versteht", whyEn: "Can you explain this rule to me?" },
      { tab: 3, q: "Nach der Arbeit will ich mich ___spannen.", en: "to relax", options: ["ent", "er", "be"], answer: "ent", why: "sich entspannen: ent = weg mit der Spannung", whyEn: "After work I want to relax." },
      { tab: 3, q: "Er hat die Rechnung schon ___.", en: "paid", options: ["bezahlt", "gebezahlt", "begezahlt"], answer: "bezahlt", why: "Nicht trennbar: kein „ge“ im Perfekt.", whyEn: "Not separable: no ge in the Perfekt." },
    ] },
  { id: "artikel", cat: "woerter", sign: "-ung", title: "Der, die, das an der Endung erkennen", titleEn: "Spot der, die, das by the ending", sub: "Die letzten Buchstaben verraten oft den Artikel.", min: 5,
    intro: { de: "Bei vielen Nomen musst du den Artikel nicht raten. Schau auf das Ende des Wortes.", en: "With many nouns you don't have to guess the article. Look at the end of the word." },
    warn: [{ de: "Es gibt Ausnahmen, zum Beispiel *der* Moment, *das* Labor. Lerne neue Nomen trotzdem immer mit Artikel.", en: "There are exceptions, e.g. der Moment, das Labor. Still learn every new noun with its article." }],
    sections: [{ tab: "", title: "Drei Gruppen", titleEn: "Three groups", blocks: [
      B("die | -ung, -heit, -keit, -schaft, -ion, -tät | always feminine", `die Wohn*ung*|flat\ndie Gesund*heit*|health\ndie Möglich*keit*|possibility\ndie Freund*schaft*|friendship\ndie Informat*ion*|information\ndie Universi*tät*|university`, `Die Wohn*ung* ist hell.|The flat is bright.`),
      B("das | -chen, -lein, -um, -ment, Verb als Nomen | mostly neuter", `das Mäd*chen*|girl\ndas Büch*lein*|little book\ndas Muse*um*|museum\ndas Doku*ment*|document\ndas Essen|food (from essen)`, `Das Rauchen ist hier verboten.|Smoking is not allowed here.`),
      B("der | -ling, -ismus, -or; Tage, Monate, Jahreszeiten | mostly masculine", `der Früh*ling*|spring\nder Tour*ismus*|tourism\nder Mot*or*|engine\nder Montag|Monday\nder Januar|January`, `Der Früh*ling* beginnt im März.|Spring starts in March.`),
    ] }],
    quiz: ([["Einladung", "die", "-ung", "invitation"], ["Brötchen", "das", "-chen", "bread roll"], ["Krankheit", "die", "-heit", "illness"], ["Lehrling", "der", "-ling", "apprentice"], ["Medikament", "das", "-ment", "medicine"], ["Mannschaft", "die", "-schaft", "team"], ["Optimismus", "der", "-ismus", "optimism"], ["Zentrum", "das", "-um", "centre"], ["Station", "die", "-ion", "station"], ["Qualität", "die", "-tät", "quality"]] as const).map(([w, a, e, en]) => ({ q: `___ ${w}`, en, options: ["der", "die", "das"], answer: a, why: `${a} ${w}: Endung ${e}`, whyEn: `the ${en}` })) },
  { id: "lange-woerter", cat: "woerter", sign: "Haus|tür", title: "Lange Wörter von hinten lesen", titleEn: "Read long words from the end", sub: "Das letzte Wort sagt, was es ist, und gibt den Artikel.", min: 4,
    intro: { de: "Teile ein langes Wort in kleine Wörter. Das letzte ist das wichtigste: Eine Haus*tür* ist eine Tür.", en: "Split a long word into small ones. The last one matters most: a Haustür is a kind of door." },
    warn: [{ de: "Manchmal steht ein „s“ oder „n“ dazwischen: Geburt*s*tag, Woche*n*ende. Es hat keine Bedeutung.", en: "Sometimes an s or n sits in between. It has no meaning." }],
    sections: [{ tab: "", title: "So geht es", titleEn: "How it works", blocks: [
      B("das Haus + die Tür | die Haustür | front door", "", `Die Haus*tür* ist offen.|The front door is open.`),
      B("krank + das Haus | das Krankenhaus | hospital", "", `Das Kranken*haus* liegt im Zentrum.|The hospital is in the centre.`),
      B("die Arbeit + der Platz | der Arbeitsplatz | workplace, job", "", `Der Arbeits*platz* ist sicher.|The job is secure.`),
    ] }],
    quiz: ([["Wörterbuch", "das", "das Buch", "dictionary"], ["Bushaltestelle", "die", "die Stelle", "bus stop"], ["Regenschirm", "der", "der Schirm", "umbrella"], ["Kinderzimmer", "das", "das Zimmer", "children's room"], ["Geburtstagsfeier", "die", "die Feier", "birthday party"], ["Stundenplan", "der", "der Plan", "timetable"], ["Krankenversicherung", "die", "die Versicherung", "health insurance"], ["Fahrrad", "das", "das Rad", "bicycle"]] as const).map(([w, a, l, en]) => ({ q: `___ ${w}`, en, options: ["der", "die", "das"], answer: a, why: `Letztes Wort: ${l}. Also ${a} ${w}.`, whyEn: `the ${en}` })) },
  { id: "verb-position", cat: "saetze", sign: "weil …", title: "weil, denn, deshalb: Wo steht das Verb?", titleEn: "weil, denn, deshalb: where does the verb go?", sub: "Drei Gruppen, drei Plätze für das Verb.", min: 6,
    intro: { de: "Das kleine Wort zwischen zwei Sätzen entscheidet, wo das Verb steht. Das brauchst du im Schreiben und im Sprechen.", en: "The little word between two sentences decides where the verb goes. You need this in writing and speaking." },
    sections: [{ tab: "", title: "Drei Gruppen", titleEn: "Three groups", blocks: [
      B("weil, dass, wenn, obwohl | Verb am Ende | verb at the end", "", `Ich lerne Deutsch, weil ich in Wien arbeiten *möchte*.|I'm learning German because I would like to work in Vienna.\nIch hoffe, dass du morgen *kommst*.|I hope you're coming tomorrow.\nWenn es *regnet*, *bleiben* wir zu Hause.|If it rains, we'll stay at home.`),
      B("und, aber, oder, denn, sondern | Verb wie immer auf Platz 2 | verb stays in position 2", "", `Ich bleibe zu Hause, denn ich *bin* krank.|I'm staying at home because I'm ill.\nIch möchte kommen, aber ich *habe* keine Zeit.|I'd like to come, but I have no time.`),
      B("deshalb, trotzdem, danach, dann | Verb direkt danach | verb right after it", "", `Ich bin krank, deshalb *bleibe* ich zu Hause.|I'm ill, so I'm staying at home.\nEs regnet, trotzdem *gehen* wir spazieren.|It's raining, but we're going for a walk anyway.`),
    ] }],
    quiz: [
      { q: "Ich komme nicht, weil ich ___.", en: "because I have to work", options: ["arbeiten muss", "muss arbeiten"], answer: "arbeiten muss", why: "weil: Verb am Ende", whyEn: "I'm not coming because I have to work." },
      { q: "Ich bin müde, deshalb ___ ins Bett.", en: "so I'm going to bed", options: ["gehe ich", "ich gehe"], answer: "gehe ich", why: "deshalb: Verb direkt danach", whyEn: "I'm tired, so I'm going to bed." },
      { q: "Er isst kein Fleisch, denn ___ Vegetarier.", en: "because he is a vegetarian", options: ["er ist", "ist er"], answer: "er ist", why: "denn: Verb auf Platz 2", whyEn: "He doesn't eat meat because he is a vegetarian." },
      { q: "Ich glaube, dass der Kurs um neun ___.", en: "that the course starts at nine", options: ["beginnt", "beginnen"], answer: "beginnt", why: "dass: Das konjugierte Verb steht am Ende.", whyEn: "I think that the course starts at nine." },
      { q: "Es ist teuer, trotzdem ___ das Handy.", en: "I'm buying it anyway", options: ["kaufe ich", "ich kaufe"], answer: "kaufe ich", why: "trotzdem: Verb direkt danach", whyEn: "It's expensive, but I'm buying the phone anyway." },
      { q: "Wenn ich Zeit habe, ___ dich.", en: "I'll visit you", options: ["besuche ich", "ich besuche"], answer: "besuche ich", why: "Nach dem wenn-Satz kommt sofort das Verb.", whyEn: "If I have time, I'll visit you." },
      { q: "Wir fahren ans Meer, obwohl das Wetter schlecht ___.", en: "although the weather is bad", options: ["ist", "sein"], answer: "ist", why: "obwohl: Verb am Ende", whyEn: "We're going to the seaside although the weather is bad." },
      { q: "Zuerst essen wir, dann ___ ins Kino.", en: "then we go to the cinema", options: ["gehen wir", "wir gehen"], answer: "gehen wir", why: "dann: Verb direkt danach", whyEn: "First we eat, then we go to the cinema." },
    ] },
  { id: "kleine-woerter", cat: "pruefung", sign: "nur", title: "Kleine Wörter, große Falle", titleEn: "Small words, big trap", sub: "nur, erst, fast, nicht mehr: Sie entscheiden bei Richtig oder Falsch.", min: 5,
    intro: { de: "In Lesen und Hören klingt eine falsche Antwort oft fast richtig. Der Unterschied ist ein kleines Wort. Suche es zuerst.", en: "In reading and listening, a wrong answer often sounds almost right. The difference is one small word. Look for it first." },
    sections: [{ tab: "", title: "Diese Wörter ändern alles", titleEn: "These words change everything", blocks: [
      B("nicht mehr · noch nicht | früher ja, jetzt nein · jetzt nein, später ja | no longer · not yet", "", `Sie wohnt *nicht mehr* in Graz.|She no longer lives in Graz.\nIch habe den Brief *noch nicht* geschrieben.|I haven't written the letter yet.`),
      B("nur · außer | nicht mehr als das · alle, aber nicht … | only · except", "", `Der Bus fährt *nur* am Wochenende.|The bus only runs at weekends.\nWir haben jeden Tag *außer* Montag geöffnet.|We are open every day except Monday.`),
      B("erst · schon | später als gedacht · früher als gedacht | not until · already", "", `Der Kurs beginnt *erst* um zehn.|The course doesn't start until ten.\nDas Geschäft öffnet *schon* um sechs.|The shop opens as early as six.`),
      B("fast · mindestens · höchstens | nicht ganz · so viel oder mehr · so viel oder weniger | almost · at least · at most", "", `*Fast* alle Gäste sind gekommen.|Almost all the guests came.\nEs gibt *höchstens* zwanzig Plätze.|There are twenty places at most.`),
    ] }],
    quiz: ([
      ["Das Museum ist täglich außer montags geöffnet.", "Am Montag kann man das Museum besuchen.", "Falsch", "außer montags = am Montag nicht", "The museum is closed on Mondays."],
      ["Anna raucht nicht mehr.", "Früher hat Anna geraucht.", "Richtig", "nicht mehr = früher ja, jetzt nein", "Anna used to smoke."],
      ["Ich habe den Brief noch nicht geschrieben.", "Der Brief ist schon fertig.", "Falsch", "noch nicht = jetzt nein, später ja", "The letter isn't written yet."],
      ["Am Kurs können höchstens 20 Personen teilnehmen.", "Es gibt Platz für 25 Personen.", "Falsch", "höchstens 20 = 20 oder weniger", "At most 20 people can take part."],
      ["Die Teilnehmer müssen mindestens 18 Jahre alt sein.", "Mit 20 Jahren darf man teilnehmen.", "Richtig", "mindestens 18 = 18 oder älter", "Participants must be at least 18."],
      ["Fast alle Gäste sind gekommen.", "Alle Gäste waren da.", "Falsch", "fast alle = nicht ganz alle", "Almost all the guests came."],
      ["Dieser Zug fährt nur am Wochenende.", "Am Mittwoch fährt dieser Zug nicht.", "Richtig", "nur am Wochenende = an anderen Tagen nicht", "This train only runs at weekends."],
      ["Die Bäckerei öffnet schon um sechs Uhr.", "Um sieben Uhr kann man dort einkaufen.", "Richtig", "schon um sechs = ab sechs, das ist früh", "The bakery opens as early as six."],
    ] as const).map(([t, s, a, why, whyEn]) => ({ q: `„${t}“ → ${s}`, options: ["Richtig", "Falsch"], answer: a, why, whyEn })) },
];

const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
/** Up to 10 questions. Fixed answer sets (der/die/das, Richtig/Falsch) keep their order. */
export const tippQuiz = (t: Tipp, tab?: number): TQ[] => shuffle(tab === undefined ? t.quiz : t.quiz.filter((q) => q.tab === tab)).slice(0, 10).map((q) => ({ ...q, options: ["der", "Richtig"].includes(q.options[0]) ? q.options : shuffle(q.options) }));
export const plain = (s: string) => s.replace(/\*/g, "");
