// Redemittel (what to say, by situation) and Wendungen (fixed expressions, by exam topic). Own texts, written for this app.
// Line format: German | English | optional label (du, Sie).
export type Phrase = { de: string; en: string; tag?: string };
export type Group = { name: string; cue: string; cueEn: string; list: Phrase[] };
export type RTab = { id: string; de: string; sub: string; subEn: string; groups: Group[] };
export type WTheme = { id: string; de: string; en: string; list: Phrase[] };
const P = (s: string): Phrase[] => s.trim().split("\n").map((l) => { const [de, en, tag] = l.split("|").map((x) => x.trim()); return tag ? { de, en, tag } : { de, en }; });

export const REDEMITTEL: RTab[] = [
  { id: "sprechen-1", de: "Sprechen 1", sub: "Gemeinsam etwas planen", subEn: "Plan something together", groups: [
    { name: "Anfangen", cue: "Du beginnst das Gespräch über die Planung.", cueEn: "You open the planning talk.", list: P(`
Wir sollen zusammen … planen. Wollen wir anfangen?|We are supposed to plan … together. Shall we start?
Zuerst müssen wir überlegen, wann wir uns treffen.|First we have to think about when to meet.
Lass uns zuerst über den Termin sprechen.|Let's talk about the date first.|du`) },
    { name: "Vorschlagen", cue: "Du machst einen Vorschlag.", cueEn: "You make a suggestion.", list: P(`
Wie wäre es, wenn wir am Samstag fahren?|How about going on Saturday?
Ich schlage vor, dass wir Blumen mitbringen.|I suggest that we bring flowers.
Wir könnten auch etwas zusammen kochen.|We could also cook something together.
Wollen wir uns vor dem Bahnhof treffen?|Shall we meet in front of the station?
Ich habe eine Idee: Wir machen ein Picknick.|I have an idea: let's have a picnic.`) },
    { name: "Nach der Meinung fragen", cue: "Du fragst deinen Partner nach seiner Meinung.", cueEn: "You ask your partner for an opinion.", list: P(`
Was hältst du davon?|What do you think of that?|du
Was meinst du dazu?|What's your view on that?|du
Bist du damit einverstanden?|Do you agree with that?|du
Passt dir der Termin?|Does the date suit you?|du
Hast du eine bessere Idee?|Do you have a better idea?|du`) },
    { name: "Zustimmen", cue: "Dir gefällt der Vorschlag. Du stimmst zu.", cueEn: "You like the suggestion and agree.", list: P(`
Das ist eine gute Idee.|That's a good idea.
Damit bin ich einverstanden.|I agree with that.
Ja, das passt mir gut.|Yes, that suits me well.
Du hast recht, das ist praktischer.|You're right, that's more practical.|du
Einverstanden, so machen wir es.|Agreed, that's how we'll do it.`) },
    { name: "Höflich ablehnen", cue: "Der Vorschlag gefällt dir nicht. Du lehnst höflich ab.", cueEn: "You don't like the suggestion and turn it down politely.", list: P(`
Das finde ich nicht so gut, weil es zu teuer ist.|I don't think that's so good because it's too expensive.
Am Samstag kann ich leider nicht.|Unfortunately I can't on Saturday.
Das ist zwar eine schöne Idee, aber wir haben zu wenig Zeit.|It's a nice idea, but we have too little time.
Vielleicht wäre es besser, wenn wir mit dem Zug fahren.|Maybe it would be better if we went by train.`) },
    { name: "Aufgaben verteilen", cue: "Du klärst, wer was macht.", cueEn: "You sort out who does what.", list: P(`
Wer kümmert sich um die Getränke?|Who takes care of the drinks?
Ich kann die Einladungen schreiben.|I can write the invitations.
Könntest du bitte den Kuchen besorgen?|Could you get the cake, please?|du
Dann übernehme ich die Musik.|Then I'll take over the music.`) },
    { name: "Sich einigen", cue: "Ihr habt alles besprochen. Du fasst das Ergebnis zusammen.", cueEn: "Everything is settled and you sum up.", list: P(`
Gut, dann machen wir es so.|Good, then let's do it like that.
Also treffen wir uns am Freitag um sechs.|So we'll meet on Friday at six.
Als Kompromiss schlage ich vor, dass wir uns die Kosten teilen.|As a compromise I suggest we share the costs.
Dann haben wir alles geplant.|Then we have planned everything.`) },
  ] },
  { id: "sprechen-2", de: "Sprechen 2", sub: "Ein Thema präsentieren", subEn: "Present a topic", groups: [
    { name: "Thema und Aufbau", cue: "Du beginnst deine Präsentation.", cueEn: "You open your presentation.", list: P(`
Ich möchte Ihnen heute mein Thema vorstellen.|Today I would like to present my topic.|Sie
Das Thema meiner Präsentation ist …|The topic of my presentation is …
Zuerst spreche ich über meine eigenen Erfahrungen.|First I will talk about my own experiences.
Danach erzähle ich etwas über mein Heimatland.|After that I will say something about my home country.
Am Ende sage ich Ihnen meine Meinung.|At the end I will tell you my opinion.|Sie`) },
    { name: "Eigene Erfahrung", cue: "Du erzählst, was du selbst erlebt hast.", cueEn: "You describe your own experience.", list: P(`
Ich habe selbst schon erlebt, dass …|I have experienced myself that …
Als ich ein Kind war, hatten wir kein Handy.|When I was a child, we had no mobile phone.
In meiner Familie ist das sehr wichtig.|That is very important in my family.
Früher habe ich das oft gemacht, heute nur noch selten.|I used to do that a lot, now only rarely.`) },
    { name: "Situation im Heimatland", cue: "Du beschreibst, wie es in deinem Land ist.", cueEn: "You describe the situation in your country.", list: P(`
In meinem Heimatland ist das ganz anders.|In my home country that is quite different.
Bei uns ist es normal, dass die Familie zusammen isst.|With us it is normal for the family to eat together.
Viele Leute in Bangladesch denken, dass …|Many people in Bangladesh think that …
Auf dem Land ist es anders als in der Stadt.|In the countryside it is different from the city.`) },
    { name: "Vorteile", cue: "Du nennst einen Vorteil.", cueEn: "You name an advantage.", list: P(`
Ein großer Vorteil ist, dass man Zeit spart.|A big advantage is that you save time.
Dafür spricht, dass es billiger ist.|A point in favour is that it is cheaper.
Positiv finde ich auch, dass …|Another thing I find positive is that …`) },
    { name: "Nachteile", cue: "Du nennst einen Nachteil.", cueEn: "You name a disadvantage.", list: P(`
Ein Nachteil ist aber, dass es viel Geld kostet.|One disadvantage, however, is that it costs a lot of money.
Dagegen spricht, dass viele keine Zeit haben.|A point against it is that many people have no time.
Problematisch ist, dass …|The problem is that …`) },
    { name: "Eigene Meinung", cue: "Du sagst am Ende, was du selbst denkst.", cueEn: "You say what you think yourself.", list: P(`
Meiner Meinung nach sind die Vorteile größer.|In my opinion the advantages are greater.
Ich bin der Meinung, dass jeder das selbst entscheiden soll.|I think everyone should decide that for themselves.
Ich persönlich würde es wieder so machen.|Personally, I would do it the same way again.`) },
    { name: "Schluss", cue: "Du beendest die Präsentation.", cueEn: "You close the presentation.", list: P(`
Damit bin ich am Ende meiner Präsentation.|That brings me to the end of my presentation.
Vielen Dank für Ihre Aufmerksamkeit.|Thank you for your attention.|Sie
Haben Sie noch Fragen?|Do you have any questions?|Sie`) },
  ] },
  { id: "sprechen-3", de: "Sprechen 3", sub: "Rückmeldung geben, fragen und antworten", subEn: "Give feedback, ask and answer", groups: [
    { name: "Rückmeldung geben", cue: "Dein Partner ist fertig. Du sagst, was dir gefallen hat.", cueEn: "Your partner has finished. Say what you liked.", list: P(`
Vielen Dank für deine interessante Präsentation.|Thank you for your interesting presentation.|du
Besonders interessant fand ich das Beispiel aus deinem Land.|I found the example from your country especially interesting.|du
Das war für mich neu.|That was new to me.
Du hast alles sehr klar erklärt.|You explained everything very clearly.|du`) },
    { name: "Eine Frage stellen", cue: "Du stellst eine Frage zur Präsentation.", cueEn: "You ask a question about the presentation.", list: P(`
Ich habe noch eine Frage: Wie machst du das selbst?|I have one more question: how do you do that yourself?|du
Kannst du dazu noch ein Beispiel nennen?|Can you give another example of that?|du
Glaubst du, dass sich das in Zukunft ändert?|Do you think that will change in the future?|du
Was würdest du einem Freund raten?|What would you advise a friend?|du`) },
    { name: "Antworten", cue: "Du beantwortest eine Frage.", cueEn: "You answer a question.", list: P(`
Ja, das glaube ich schon, denn …|Yes, I do think so, because …
Bei mir ist das so: Ich fahre meistens mit dem Rad.|In my case it's like this: I mostly go by bike.
Wie ich schon gesagt habe, ist das bei uns normal.|As I already said, that is normal with us.`) },
    { name: "Zeit gewinnen", cue: "Du brauchst einen Moment zum Nachdenken.", cueEn: "You need a moment to think.", list: P(`
Das ist eine gute Frage. Einen Moment, bitte.|That's a good question. One moment, please.
Darüber muss ich kurz nachdenken.|I have to think about that for a moment.
Wie soll ich das sagen?|How should I put it?`) },
    { name: "Nachfragen", cue: "Du hast etwas nicht verstanden.", cueEn: "You didn't understand something.", list: P(`
Entschuldigung, das habe ich nicht verstanden.|Sorry, I didn't understand that.
Könnten Sie die Frage bitte wiederholen?|Could you repeat the question, please?|Sie
Meinst du, dass es zu teuer ist?|Do you mean that it's too expensive?|du`) },
  ] },
  { id: "schreiben", de: "Schreiben", sub: "E-Mail an Freunde, Forum, formelle E-Mail", subEn: "Email to friends, forum post, formal email", groups: [
    { name: "Anrede", cue: "Du beginnst eine E-Mail.", cueEn: "You start an email.", list: P(`
Liebe Sara,|Dear Sara,|du
Lieber Tom,|Dear Tom,|du
Hallo zusammen,|Hello everyone, (forum)|du
Sehr geehrte Frau Müller,|Dear Ms Müller,|Sie
Sehr geehrte Damen und Herren,|Dear Sir or Madam,|Sie`) },
    { name: "Einleitung", cue: "Du schreibst den ersten Satz nach der Anrede.", cueEn: "You write the first sentence after the greeting.", list: P(`
wie geht es dir? Ich hoffe, gut.|how are you? I hope you're well.|du
danke für deine E-Mail. Ich habe mich sehr gefreut.|thanks for your email. I was very pleased.|du
vielen Dank für Ihre Einladung zum Gespräch.|thank you for inviting me to the meeting.|Sie
ich schreibe Ihnen, weil ich eine Bitte habe.|I am writing because I have a request.|Sie`) },
    { name: "Absagen und entschuldigen", cue: "Du kannst nicht kommen und entschuldigst dich.", cueEn: "You can't come and apologise.", list: P(`
Es tut mir leid, dass ich nicht kommen konnte.|I'm sorry that I couldn't come.
Leider kann ich am Montag nicht kommen, weil ich krank bin.|Unfortunately I can't come on Monday because I am ill.
Bitte entschuldigen Sie, dass ich mich erst jetzt melde.|Please excuse my late reply.|Sie`) },
    { name: "Termin und Vorschlag", cue: "Du schlägst einen Termin vor.", cueEn: "You suggest a date.", list: P(`
Hast du am Wochenende Zeit?|Are you free at the weekend?|du
Wollen wir uns am Freitag um fünf treffen?|Shall we meet on Friday at five?|du
Könnten wir den Termin auf Dienstag verschieben?|Could we move the appointment to Tuesday?
Würde Ihnen Mittwoch um zehn Uhr passen?|Would Wednesday at ten suit you?|Sie`) },
    { name: "Meinung im Forum", cue: "Du schreibst deine Meinung in ein Forum.", cueEn: "You give your opinion in a forum.", list: P(`
Ich finde das Thema sehr wichtig.|I find the topic very important.
Ich bin auch der Meinung, dass Kinder draußen spielen sollen.|I also think children should play outside.
Da kann ich nur zustimmen.|I can only agree with that.
Das sehe ich anders, denn …|I see that differently, because …`) },
    { name: "Begründen und erzählen", cue: "Du verbindest Sätze und nennst Gründe.", cueEn: "You link sentences and give reasons.", list: P(`
Der Grund dafür ist, dass ich viel arbeiten muss.|The reason is that I have to work a lot.
Deshalb habe ich lange nicht geschrieben.|That's why I haven't written for a long time.
Zuerst haben wir gegessen, danach haben wir getanzt.|First we ate, then we danced.
Am schönsten war das Feuerwerk.|The nicest part was the fireworks.`) },
    { name: "Um etwas bitten", cue: "Du bittest höflich um etwas.", cueEn: "You politely ask for something.", list: P(`
Könnten Sie mir bitte mehr Informationen schicken?|Could you please send me more information?|Sie
Ich wäre Ihnen dankbar, wenn Sie mir bald antworten.|I would be grateful for a quick reply.|Sie
Kannst du mir bitte Bescheid sagen?|Can you let me know, please?|du`) },
    { name: "Schluss und Gruß", cue: "Du beendest die E-Mail.", cueEn: "You end the email.", list: P(`
Ich freue mich auf deine Antwort.|I look forward to your answer.|du
Schreib mir bald!|Write to me soon!|du
Liebe Grüße|Love / Best wishes|du
Ich freue mich auf Ihre Antwort.|I look forward to your reply.|Sie
Mit freundlichen Grüßen|Yours sincerely|Sie`) },
  ] },
  { id: "lesen-4", de: "Lesen 4", sub: "Meinungen erkennen: Ist die Person dafür?", subEn: "Spot opinions: is the person in favour?", groups: [
    { name: "Dafür (Ja)", cue: "Welcher Satz zeigt: Die Person ist dafür?", cueEn: "Which sentence shows the person is in favour?", list: P(`
Das ist schon lange nötig.|That has been necessary for a long time.
Ich halte das für eine sinnvolle Regel.|I consider that a sensible rule.
Endlich tut jemand etwas!|At last somebody is doing something!
Das sollte überall so sein.|It should be like that everywhere.`) },
    { name: "Dagegen (Nein)", cue: "Welcher Satz zeigt: Die Person ist dagegen?", cueEn: "Which sentence shows the person is against it?", list: P(`
Das bringt doch nichts.|That's no use at all.
Das geht mir zu weit.|That goes too far for me.
Jeder soll selbst entscheiden dürfen.|Everyone should be allowed to decide for themselves.
Ich sehe keinen Grund für so ein Verbot.|I see no reason for such a ban.`) },
    { name: "Achtung: erst ja, dann nein", cue: "Welcher Satz klingt zuerst positiv, ist es am Ende aber nicht?", cueEn: "Which sentence sounds positive first but isn't in the end?", list: P(`
Die Idee ist gut gemeint, aber sie löst das Problem nicht.|The idea is well meant, but it doesn't solve the problem.
Ich verstehe die Sorgen der Eltern, trotzdem bin ich gegen ein Verbot.|I understand the parents' worries, but I am still against a ban.
Zwar wäre es dann ruhiger, aber die Läden verlieren Kunden.|It would be quieter then, but the shops would lose customers.`) },
  ] },
];

export const WENDUNGEN: WTheme[] = [
  { id: "alltag", de: "Alltag und Zuhause", en: "Daily life and home", list: P(`
früh aufstehen|to get up early
den Bus verpassen|to miss the bus
den Haushalt machen|to do the housework
den Müll rausbringen|to take out the rubbish
die Wohnung aufräumen|to tidy the flat
Wäsche waschen|to do the laundry
etwas zu Ende bringen|to finish something
sich um die Kinder kümmern|to look after the children
sich Zeit nehmen für die Familie|to make time for the family
in Eile sein|to be in a hurry
zu spät kommen|to be late
Bescheid sagen|to let someone know
an der Reihe sein|to be next, to be one's turn
Schlange stehen|to queue
etwas eilig haben|to be in a rush
seine Ruhe haben wollen|to want some peace and quiet`) },
  { id: "wohnen", de: "Wohnen und Nachbarn", en: "Living and neighbours", list: P(`
eine Wohnung suchen|to look for a flat
zur Miete wohnen|to live in rented accommodation
einen Mietvertrag unterschreiben|to sign a lease
Miete zahlen|to pay rent
in eine andere Stadt ziehen|to move to another city
mit jemandem zusammenwohnen|to share a home with someone
gute Nachbarn haben|to have good neighbours
sich über den Lärm beschweren|to complain about the noise
die Hausordnung beachten|to follow the house rules
Rücksicht nehmen auf die Nachbarn|to be considerate of the neighbours
im Erdgeschoss wohnen|to live on the ground floor
sich zu Hause wohlfühlen|to feel comfortable at home`) },
  { id: "arbeit", de: "Arbeit und Beruf", en: "Work and career", list: P(`
sich um eine Stelle bewerben|to apply for a job
einen Lebenslauf schreiben|to write a CV
zum Vorstellungsgespräch gehen|to go to a job interview
eine Ausbildung machen|to do vocational training
Vollzeit arbeiten|to work full time
Überstunden machen|to work overtime
Geld verdienen|to earn money
für etwas verantwortlich sein|to be responsible for something
im Team arbeiten|to work in a team
von zu Hause arbeiten|to work from home
eine Pause machen|to take a break
Urlaub nehmen|to take time off
sich krankmelden|to call in sick
einen Termin verschieben|to postpone an appointment
eine Entscheidung treffen|to make a decision
arbeitslos werden|to lose one's job`) },
  { id: "lernen", de: "Schule und Lernen", en: "School and learning", list: P(`
einen Kurs besuchen|to attend a course
sich für einen Kurs anmelden|to sign up for a course
sich auf eine Prüfung vorbereiten|to prepare for an exam
eine Prüfung bestehen|to pass an exam
durch eine Prüfung fallen|to fail an exam
gute Noten bekommen|to get good marks
Hausaufgaben machen|to do homework
Fortschritte machen|to make progress
einen Fehler machen|to make a mistake
etwas auswendig lernen|to learn something by heart
eine Frage stellen|to ask a question
Fragen beantworten|to answer questions
an einem Kurs teilnehmen|to take part in a course
etwas im Wörterbuch nachschlagen|to look something up in the dictionary
Erfahrungen sammeln|to gain experience
sich Notizen machen|to take notes`) },
  { id: "gesundheit", de: "Gesundheit und Sport", en: "Health and sport", list: P(`
einen Arzttermin haben|to have a doctor's appointment
Schmerzen haben|to be in pain
sich erkälten|to catch a cold
Medikamente nehmen|to take medicine
ein Rezept bekommen|to get a prescription
im Bett bleiben|to stay in bed
wieder gesund werden|to get well again
auf die Gesundheit achten|to look after one's health
Sport treiben|to do sport
sich gesund ernähren|to eat healthily
mit dem Rauchen aufhören|to stop smoking
sich beim Sport verletzen|to get injured doing sport
in Form bleiben|to stay in shape
genug schlafen|to get enough sleep
unter Stress stehen|to be under stress`) },
  { id: "reisen", de: "Reisen und Urlaub", en: "Travel and holidays", list: P(`
eine Reise buchen|to book a trip
Urlaub machen|to go on holiday
ins Ausland fahren|to go abroad
den Koffer packen|to pack one's suitcase
ein Zimmer reservieren|to reserve a room
eine Stadt besichtigen|to visit the sights of a city
nach dem Weg fragen|to ask for directions
sich verlaufen|to get lost (on foot)
am Strand liegen|to lie on the beach
etwas unternehmen|to do something, go out
unterwegs sein|to be on the way, be out and about
Geld wechseln|to change money
an einer Führung teilnehmen|to go on a guided tour
sich auf den Urlaub freuen|to look forward to the holiday
wieder nach Hause kommen|to come back home`) },
  { id: "verkehr", de: "Verkehr", en: "Transport", list: P(`
mit dem Zug fahren|to go by train
zu Fuß gehen|to walk
in den Bus einsteigen|to get on the bus
an der nächsten Haltestelle aussteigen|to get off at the next stop
in München umsteigen|to change (trains) in Munich
im Stau stehen|to be stuck in traffic
einen Parkplatz suchen|to look for a parking space
Verspätung haben|to be delayed
eine Fahrkarte kaufen|to buy a ticket
den Führerschein machen|to get one's driving licence
einen Unfall haben|to have an accident
eine Straße überqueren|to cross a street
ein Auto mieten|to rent a car
öffentliche Verkehrsmittel benutzen|to use public transport`) },
  { id: "freizeit", de: "Freizeit und Freunde", en: "Free time and friends", list: P(`
sich mit Freunden treffen|to meet up with friends
sich verabreden|to arrange to meet
jemanden zum Essen einladen|to invite someone for a meal
eine Party feiern|to have a party
ein Geschenk mitbringen|to bring a present
Spaß haben|to have fun
Lust auf etwas haben|to feel like (doing) something
sich für Musik interessieren|to be interested in music
ein Instrument spielen|to play an instrument
ins Kino gehen|to go to the cinema
einen Ausflug machen|to go on a day trip
spazieren gehen|to go for a walk
jemanden kennenlernen|to get to know someone
in Kontakt bleiben|to stay in touch
sich langweilen|to be bored
Mitglied in einem Verein sein|to be a member of a club`) },
  { id: "essen", de: "Essen und Einkaufen", en: "Food and shopping", list: P(`
einkaufen gehen|to go shopping
einen Tisch reservieren|to book a table
Essen bestellen|to order food
die Rechnung bezahlen|to pay the bill
selbst kochen|to cook for oneself
den Tisch decken|to lay the table
Hunger haben|to be hungry
bar bezahlen|to pay in cash
mit Karte zahlen|to pay by card
im Angebot sein|to be on special offer
Geld sparen|to save money
Geld ausgeben|to spend money
etwas umtauschen|to exchange something
im Internet bestellen|to order online
etwas anprobieren|to try something on
auf Fleisch verzichten|to go without meat`) },
  { id: "medien", de: "Medien und Technik", en: "Media and technology", list: P(`
im Internet surfen|to surf the internet
eine Nachricht schicken|to send a message
eine App herunterladen|to download an app
Fotos hochladen|to upload photos
den Computer einschalten|to switch on the computer
das Handy ausschalten|to switch off the phone
Nachrichten lesen|to read the news
online sein|to be online
eine Sendung sehen|to watch a programme
etwas in der Zeitung lesen|to read something in the newspaper
sich im Internet informieren|to find information online
den Akku aufladen|to charge the battery
nicht mehr funktionieren|to have stopped working
seine Daten schützen|to protect one's data`) },
  { id: "umwelt", de: "Umwelt und Gesellschaft", en: "Environment and society", list: P(`
die Umwelt schützen|to protect the environment
den Müll trennen|to separate waste
Strom sparen|to save electricity
weniger Plastik benutzen|to use less plastic
das Klima schützen|to protect the climate
in der Natur sein|to be out in nature
sich für andere einsetzen|to stand up for others
freiwillig helfen|to volunteer
Geld spenden|to donate money
ein Problem lösen|to solve a problem
gegen ein Verbot sein|to be against a ban
an einer Demonstration teilnehmen|to take part in a demonstration
Verantwortung übernehmen|to take responsibility
die Regeln einhalten|to keep to the rules`) },
  { id: "gefuehle", de: "Gefühle und Meinung", en: "Feelings and opinion", list: P(`
gute Laune haben|to be in a good mood
sich Sorgen machen|to worry
Angst haben vor der Prüfung|to be afraid of the exam
sich über ein Geschenk freuen|to be happy about a present
sich über den Chef ärgern|to be annoyed with the boss
stolz auf etwas sein|to be proud of something
zufrieden sein mit dem Ergebnis|to be happy with the result
derselben Meinung sein|to be of the same opinion
recht haben|to be right
einen Rat geben|to give advice
sich an etwas gewöhnen|to get used to something
Heimweh haben|to be homesick
sich streiten|to argue
sich wieder vertragen|to make up again
jemandem vertrauen|to trust someone
die Hoffnung nicht aufgeben|not to give up hope`) },
];
export const W_COUNT = WENDUNGEN.reduce((n, t) => n + t.list.length, 0);
export const R_COUNT = REDEMITTEL.reduce((n, t) => n + t.groups.reduce((m, g) => m + g.list.length, 0), 0);

// Situations that overlap: a phrase from one could also fit the other, so they are never used as each other's wrong answer.
const NEAR: [string, string][] = [
  ["Anfangen", "Vorschlagen"], ["Anfangen", "Aufgaben verteilen"], ["Vorschlagen", "Höflich ablehnen"], ["Vorschlagen", "Sich einigen"], ["Vorschlagen", "Aufgaben verteilen"], ["Vorschlagen", "Nach der Meinung fragen"], ["Zustimmen", "Sich einigen"],
  ["Thema und Aufbau", "Eigene Meinung"], ["Thema und Aufbau", "Situation im Heimatland"], ["Thema und Aufbau", "Eigene Erfahrung"], ["Eigene Erfahrung", "Situation im Heimatland"], ["Vorteile", "Eigene Meinung"], ["Nachteile", "Eigene Meinung"], ["Vorteile", "Situation im Heimatland"], ["Nachteile", "Situation im Heimatland"],
  ["Eine Frage stellen", "Nachfragen"], ["Antworten", "Zeit gewinnen"],
  ["Einleitung", "Um etwas bitten"], ["Einleitung", "Absagen und entschuldigen"], ["Einleitung", "Schluss und Gruß"], ["Termin und Vorschlag", "Um etwas bitten"], ["Termin und Vorschlag", "Absagen und entschuldigen"], ["Absagen und entschuldigen", "Begründen und erzählen"], ["Meinung im Forum", "Begründen und erzählen"],
  ["Dagegen (Nein)", "Achtung: erst ja, dann nein"],
];
const near = (a: string, b: string) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
export type PQ = { ask: string; askEn?: string; options: string[]; answer: string; why: string; whyEn: string };
const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const one = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
/** Three wrong answers: from different situations first, then more from the allowed ones. */
const wrongFor = (t: RTab, g: Group) => {
  const ok = shuffle(t.groups.filter((x) => x !== g && !near(x.name, g.name)));
  const first = ok.map((x) => one(x.list).de);
  return [...new Set([...first, ...shuffle(ok.flatMap((x) => x.list.map((q) => q.de)))])].slice(0, 3);
};
/** Situation -> the phrase that fits. Wrong answers come from other situations of the same exam part. */
export function redemittelQuiz(t: RTab, n = 10): PQ[] {
  const all = shuffle(t.groups.flatMap((g) => g.list.map((p) => ({ g, p })))).slice(0, n);
  return all.map(({ g, p }) => ({ ask: g.cue, askEn: g.cueEn, answer: p.de, options: shuffle([p.de, ...wrongFor(t, g)]), why: `${g.name}: ${p.de}`, whyEn: p.en }));
}
/** English -> German expression. Wrong answers come from the same topic. */
export function wendungenQuiz(t: WTheme, n = 10): PQ[] {
  return shuffle(t.list).slice(0, n).map((p) => ({ ask: p.en, answer: p.de, options: shuffle([p.de, ...shuffle(t.list.filter((x) => x !== p)).slice(0, 3).map((x) => x.de)]), why: p.de, whyEn: p.en }));
}
