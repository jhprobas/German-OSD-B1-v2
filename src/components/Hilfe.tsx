"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { loadLookup, look, loadExtra } from "@/lib/lookup";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

type Msg = { from: "me" | "app"; text: string; sub?: string; link?: [string, string] };
const FAQ: { q: string; keys: RegExp; a: string; link: [string, string] }[] = [
  { q: "Wo übe ich einen bestimmten Teil?", keys: /\bteil\b|üben|ueben|modul/i, a: "Unter Prüfungen → Nach Modul üben. Jeder Teil ist offen, du kannst jederzeit jeden üben.", link: ["/module/lesen/", "Lesen öffnen"] },
  { q: "Wie funktioniert der Prüfungsmodus?", keys: /prüfungsmodus|abgeben|lösung/i, a: "Du beantwortest alle Fragen und kannst sie bis zur Abgabe ändern. Nach „Abgeben“ siehst du Punkte, richtige Antworten und den Beleg im Text.", link: ["/module/lesen/", "Ausprobieren"] },
  { q: "Wie markiere ich Text?", keys: /markier|highlight|gelb|textmarker/i, a: "In Lesen und Hören: Tippe oben auf den Stift. Dann tippst du auf Wörter oder wischst darüber. Noch einmal tippen entfernt die Farbe. Mit „Fertig“ wählst du wieder Antworten.", link: ["/module/lesen/", "Lesen öffnen"] },
  { q: "Wo sehe ich meine Fehler?", keys: /fehler/i, a: "Im Fehlerheft: alle falschen Antworten aus Lesen, Hören und Konjugation, zum gezielten Üben.", link: ["/fehlerheft/", "Fehlerheft öffnen"] },
  { q: "Wie lerne ich neue Wörter?", keys: /wörter|woerter|vokabel|lernen/i, a: "Jeden Tag 10 Wörter: Karten, Beispiele, dann ein kurzer Test. Und jedes deutsche Wort in der App: 2× tippen (Handy) oder 3× klicken.", link: ["/woerter/", "10 Wörter starten"] },
  { q: "Wo finde ich Sätze für Sprechen und Schreiben?", keys: /redemittel|sätze|satz|wendung|ausdrück|phrase/i, a: "In der Bibliothek unter Redemittel: fertige Sätze für jede Situation in der Prüfung. Unter Wendungen findest du feste Ausdrücke nach Thema.", link: ["/bibliothek/redemittel/", "Redemittel öffnen"] },
  { q: "Gibt es Tricks zum Merken?", keys: /tipp|trick|merk|vorsilbe|artikel|notiz/i, a: "In der Bibliothek unter Tipps & Tricks: kurze Lektionen, die ein Muster erklären, zum Beispiel 16 kleine Wörter für hunderte Verben. Dort kannst du auch eigene Tipps speichern.", link: ["/bibliothek/tipps/", "Tipps öffnen"] },
  { q: "Wie bekomme ich eine Erinnerung?", keys: /erinner|reminder/i, a: "Wähle eine Uhrzeit. Die App legt einen täglichen Termin in deinem Kalender an.", link: ["/erinnerung/", "Erinnerung einrichten"] },
];
const clean = (s: string) => s.replace(/^(was (heißt|heisst|bedeutet)|what (does|is)|bedeutung( von)?)\s*/i, "").replace(/(\s*(auf englisch|mean))?\s*\??$/i, "").replace(/["„“'‚‘]/g, "").trim();

/** Floating help: answers questions about the app with links, and looks words up in the app dictionary. No AI server. */
export function Hilfe() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const profile = useStore((s) => s.profile);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!open) return; input.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open]);
  const ask = async (q: string) => {
    const me: Msg = { from: "me", text: q };
    const f = FAQ.find((x) => x.q === q) || (!/^(was|what)\b/i.test(q) && q.split(/\s+/).length > 2 ? FAQ.find((x) => x.keys.test(q)) : undefined);
    if (/prüfung.*(wann|datum)|wann.*prüfung/i.test(q)) { setMsgs((m) => [...m, me, { from: "app", text: `Deine Prüfung: ${new Date(profile.examDate + "T00:00:00").toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}, ${profile.centre}.`, link: ["/profil/", "Im Profil ändern"] }]); return; }
    if (f) { setMsgs((m) => [...m, me, { from: "app", text: f.a, link: f.link }]); return; }
    await loadLookup();
    const w = clean(q); const e = w ? look(w) : null;
    if (e) {
      const x = e[4] ? await loadExtra(e[4]) : null;
      setMsgs((m) => [...m, me, { from: "app", text: `${e[1] ? e[1] + " " : ""}${e[0]} · ${e[3]}\n${e[2].slice(0, 3).join(", ")}`, sub: x?.[0][0]?.[0] }]);
    } else setMsgs((m) => [...m, me, { from: "app", text: "Dazu habe ich keine Antwort. Ich kann Wege durch die App zeigen und Wörter aus dem App-Wörterbuch nachschlagen, z. B. „Was heißt Scheidung?“" }]);
  };
  const send = (e: React.FormEvent) => { e.preventDefault(); const q = text.trim(); if (!q) return; setText(""); ask(q); };
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Hilfe öffnen" aria-expanded={open} className="fixed right-4 bottom-[92px] z-40 flex size-14 items-center justify-center rounded-full bg-mark font-serif text-2xl font-semibold text-ink shadow-[0_6px_20px_rgba(0,0,0,.18)] md:right-6 md:bottom-6">?</button>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/35 md:items-end md:justify-end md:bg-transparent md:p-6" onClick={() => setOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="hilfe-t" onClick={(e) => e.stopPropagation()} className="flex h-[78vh] w-full flex-col rounded-t-3xl bg-card md:h-[560px] md:w-[400px] md:rounded-3xl md:border md:border-line md:shadow-[0_12px_40px_rgba(0,0,0,.18)]">
            <header className="flex items-center gap-3 border-b border-line px-5 py-3.5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-mark font-serif text-xl font-semibold text-ink">?</span>
              <span className="flex-1"><b id="hilfe-t" className="block">Hilfe</b><span className="text-[13px] text-mute">Wege durch die App und Wörter nachschlagen</span></span>
              <button onClick={() => setOpen(false)} aria-label="Hilfe schließen" className="flex size-11 items-center justify-center rounded-full border border-line"><Icon name="close" size={18} /></button>
            </header>
            <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-5 py-4" aria-live="polite">
              {msgs.map((m, i) => m.from === "me"
                ? <p key={i} className="max-w-[82%] self-end rounded-2xl rounded-br-sm bg-ink px-3.5 py-2.5 text-paper">{m.text}</p>
                : <div key={i} className="max-w-[90%] rounded-2xl rounded-bl-sm bg-fog px-3.5 py-3 text-[15px] whitespace-pre-line">{m.text}{m.sub && <span className="mt-1 block text-sm text-ink-2" lang="de">{m.sub}</span>}{m.link && <Link href={m.link[0]} onClick={() => setOpen(false)} className="mt-2 flex min-h-11 items-center font-semibold underline underline-offset-4">{m.link[1]}</Link>}</div>)}
              <p className="mt-1 text-[13px] text-mute">Häufige Fragen</p>
              {FAQ.map((f) => <button key={f.q} onClick={() => ask(f.q)} className="min-h-12 rounded-[14px] border-[1.5px] border-line px-3.5 text-left text-[15px] hover:border-ink">{f.q}</button>)}
            </div>
            <form onSubmit={send} className="flex gap-2.5 border-t border-line px-5 pt-3 pb-5">
              <label className="sr-only" htmlFor="hilfe-in">Wort oder Frage</label>
              <input ref={input} id="hilfe-in" value={text} onChange={(e) => setText(e.target.value)} placeholder="Wort oder Frage eingeben" className="min-h-12 flex-1 rounded-[14px] border-[1.5px] border-line bg-transparent px-3.5 text-[16px]" />
              <button aria-label="Senden" className="flex size-12 items-center justify-center rounded-[14px] bg-ink text-paper"><Icon name="chev" size={18} /></button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
