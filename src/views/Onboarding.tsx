"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { daysUntil } from "@/lib/dates";
import { Icon } from "@/components/Icon";
import { Primary, Secondary } from "@/components/ui";

const TIMES = [
  { v: 15 as const, t: "15 Minuten", s: "Eine Aufgabe und ein paar Wörter" },
  { v: 30 as const, t: "30 Minuten", s: "Empfohlen: ein Prüfungsteil und Wörter" },
  { v: 45 as const, t: "45 Minuten", s: "Zwei Teile und Wörter" },
];
const CENTRES = ["Jupiter GSD, Dhaka", "Anderes Prüfungszentrum", "Noch nicht gebucht"];

function Progress({ step }: { step: number }) {
  return (
    <div className="mb-1">
      <div className="flex gap-1.5" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-ink" : "bg-fog"}`} />)}</div>
      <div className="mt-3 text-[13px] text-mute">Schritt {step} von 4</div>
    </div>
  );
}

export function Onboarding() {
  const router = useRouter();
  const { profile, setProfile } = useStore();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(profile.name);
  const [minutes, setMinutes] = useState(profile.minutes);
  const [date, setDate] = useState(profile.examDate);
  const [centre, setCentre] = useState(profile.centre);
  const go = (n: number) => { setStep(n); window.scrollTo(0, 0); };
  const finish = () => { setProfile({ name: name.trim(), minutes, examDate: date || "2027-01-15", centre, onboarded: true }); router.replace("/"); };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-6 pt-6 pb-8">
      {step === 1 && (
        <>
          <div className="font-serif text-[22px] font-semibold">B1 Praxis</div>
          <div className="flex flex-1 flex-col justify-center gap-5">
            <ul className="flex flex-col gap-2.5">
              {["Jeden Tag eine kurze Einheit", "Vier Stufen pro Modul", "Probeprüfungen wie am Prüfungstag"].map((t, i) => (
                <li key={t} className="flex items-center gap-3"><span className={`flex size-9 items-center justify-center rounded-[10px] font-serif text-lg font-semibold ${i === 0 ? "bg-mark" : "bg-fog"}`}>{i + 1}</span><span className="text-[15px] font-medium">{t}</span></li>
              ))}
            </ul>
            <h1 className="mt-2 font-serif text-[38px] leading-[1.08] font-semibold">Bestehe das ÖSD B1, Schritt für Schritt.</h1>
            <p className="text-base leading-relaxed text-ink-2">Die App sagt dir jeden Tag, was als Nächstes kommt. Einrichten dauert etwa eine Minute. Dein Fortschritt bleibt auf diesem Gerät.</p>
          </div>
          <Primary onClick={() => go(2)}>Los geht’s <Icon name="play" size={16} /></Primary>
        </>
      )}
      {step === 2 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Wie heißt du, und wie viel Zeit hast du pro Tag?</h1>
          <label className="flex flex-col gap-1.5 text-[13px] text-mute">Vorname oder Spitzname (optional)
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={30} className="min-h-[50px] rounded-xl border border-line bg-card px-3.5 text-base text-ink" />
          </label>
          <fieldset className="flex flex-col gap-2.5"><legend className="mb-2 text-[13px] text-mute">Zeit pro Tag</legend>
            {TIMES.map((x) => (
              <label key={x.v} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-2.5 ${minutes === x.v ? "border-ink bg-mark" : "border-line bg-card"}`}>
                <input type="radio" name="min" checked={minutes === x.v} onChange={() => setMinutes(x.v)} className="size-5 accent-[var(--ink)]" />
                <span className="flex-1"><span className="block font-semibold">{x.t}</span><span className="block text-[13px] text-ink-2">{x.s}</span></span>
              </label>
            ))}
          </fieldset>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(1)}>Zurück</Secondary><Primary className="flex-1" onClick={() => go(3)}>Weiter</Primary></div>
        </>
      )}
      {step === 3 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Wann ist deine Prüfung?</h1>
          <label className="flex flex-col gap-1.5 text-[13px] text-mute">Datum
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[50px] rounded-xl border border-line bg-card px-3.5 text-base text-ink" />
          </label>
          <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 text-[13px] text-mute">Prüfungszentrum</legend>
            {CENTRES.map((c) => (
              <label key={c} className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm ${centre === c ? "border-ink bg-ink font-semibold text-paper" : "border-line"}`}>
                <input type="radio" name="centre" className="sr-only" checked={centre === c} onChange={() => setCentre(c)} />{c}
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-ink-2">{date ? `Noch ${daysUntil(date)} Tage. Der Plan richtet sich danach.` : ""}</p>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(2)}>Zurück</Secondary><Primary className="flex-1" onClick={() => go(4)}>Weiter</Primary></div>
        </>
      )}
      {step === 4 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Hier fängst du an.</h1>
          <p className="text-[15px] leading-relaxed text-ink-2">Zuerst Lesen: fünf kurze Strategiekarten (je 2 Minuten), dann jeder Prüfungsteil einzeln mit echten Aufgaben. Hören, Schreiben und Sprechen kommen in den nächsten Versionen dazu.</p>
          <section className="flex flex-col gap-1 rounded-[18px] bg-fog p-4">
            <div className="text-[13px] text-mute">Deine erste Einheit · heute</div>
            <div className="font-serif text-[22px] font-semibold">Strategie Lesen Teil 1</div>
            <div className="text-sm text-ink-2">Blog · Richtig oder Falsch · ca. 2 Minuten</div>
          </section>
          <p className="text-[13px] text-mute">Eine Einstufung (12 Minuten) kommt später. Im Profil kannst du dich anmelden, dann ist dein Fortschritt auf allen Geräten gleich.</p>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(3)}>Zurück</Secondary><Primary className="flex-1" onClick={finish}>Zu Heute <Icon name="play" size={16} /></Primary></div>
        </>
      )}
    </main>
  );
}
