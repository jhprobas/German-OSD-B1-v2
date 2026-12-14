"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { daysUntil } from "@/lib/dates";
import { Icon } from "@/components/Icon";
import { Primary, Secondary } from "@/components/ui";

const TIMES = [
  { v: 15 as const, t: "15 Minuten", s: "Eine Aufgabe und ein paar Wörter", et: "15 minutes", es: "One task and a few words" },
  { v: 30 as const, t: "30 Minuten", s: "Empfohlen: ein Prüfungsteil und Wörter", et: "30 minutes", es: "Recommended: one exam part and words" },
  { v: 45 as const, t: "45 Minuten", s: "Zwei Teile und Wörter", et: "45 minutes", es: "Two parts and words" },
];
const CENTRES: [string, string][] = [["Jupiter GSD, Dhaka", ""], ["Anderes Prüfungszentrum", "Other exam centre"], ["Noch nicht gebucht", "Not booked yet"]];

/** Small English line under German text. Follows "Englisch unter Texten" in Profil (on by default). */
function En({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const on = useStore((s) => s.settings.showEn);
  if (!on) return null;
  return <span lang="en" className={`mt-0.5 block font-sans text-[13px] leading-snug font-normal text-mute ${className}`}>{children}</span>;
}
/** Button label with an optional second English line. */
function Bi({ de, en }: { de: string; en: string }) {
  const on = useStore((s) => s.settings.showEn);
  return <span className="flex flex-col items-center leading-tight">{de}{on && <span lang="en" className="text-xs font-normal opacity-80">{en}</span>}</span>;
}

function Progress({ step }: { step: number }) {
  return (
    <div className="mb-1">
      <div className="flex gap-1.5" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-ink" : "bg-fog"}`} />)}</div>
      <div className="mt-3 text-[13px] text-mute">Schritt {step} von 4<En className="inline text-[13px]"> · Step {step} of 4</En></div>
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
              {[["Jeden Tag eine kurze Einheit", "A short session every day"], ["Vier Stufen pro Modul", "Four levels per module"], ["Probeprüfungen wie am Prüfungstag", "Mock exams like the real exam day"]].map(([t, e], i) => (
                <li key={t} className="flex items-center gap-3"><span className={`flex size-9 flex-none items-center justify-center rounded-[10px] font-serif text-lg font-semibold ${i === 0 ? "bg-mark" : "bg-fog"}`}>{i + 1}</span><span className="text-[15px] font-medium">{t}<En className="text-xs">{e}</En></span></li>
              ))}
            </ul>
            <h1 className="mt-2 font-serif text-[38px] leading-[1.08] font-semibold">Bestehe das ÖSD B1, Schritt für Schritt.<En className="mt-2 text-[15px]">Pass the ÖSD B1, step by step.</En></h1>
            <p className="text-base leading-relaxed text-ink-2">Die App sagt dir jeden Tag, was als Nächstes kommt. Einrichten dauert etwa eine Minute. Dein Fortschritt bleibt auf diesem Gerät.<En>Every day the app tells you what comes next. Setup takes about a minute. Your progress stays on this device.</En></p>
          </div>
          <Primary onClick={() => go(2)}><Bi de="Los geht’s" en="Let’s start" /> <Icon name="play" size={16} /></Primary>
        </>
      )}
      {step === 2 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Wie heißt du, und wie viel Zeit hast du pro Tag?<En className="text-sm">What’s your name, and how much time do you have each day?</En></h1>
          <label className="flex flex-col gap-1.5 text-[13px] text-mute"><span>Vorname oder Spitzname (optional)<En className="inline"> · First name or nickname (optional)</En></span>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={30} className="min-h-[50px] rounded-xl border border-line bg-card px-3.5 text-base text-ink" />
          </label>
          <fieldset className="flex flex-col gap-2.5"><legend className="mb-2 text-[13px] text-mute">Zeit pro Tag<En className="inline"> · Time per day</En></legend>
            {TIMES.map((x) => (
              <label key={x.v} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-2.5 ${minutes === x.v ? "border-ink bg-mark" : "border-line bg-card"}`}>
                <input type="radio" name="min" checked={minutes === x.v} onChange={() => setMinutes(x.v)} className="size-5 accent-[var(--ink)]" />
                <span className="flex-1"><span className="block font-semibold">{x.t}<En className="inline text-[13px]"> · {x.et}</En></span><span className="block text-[13px] text-ink-2">{x.s}</span><En className="text-xs">{x.es}</En></span>
              </label>
            ))}
          </fieldset>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(1)}><Bi de="Zurück" en="Back" /></Secondary><Primary className="flex-1" onClick={() => go(3)}><Bi de="Weiter" en="Next" /></Primary></div>
        </>
      )}
      {step === 3 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Wann ist deine Prüfung?<En className="text-sm">When is your exam?</En></h1>
          <label className="flex flex-col gap-1.5 text-[13px] text-mute"><span>Datum<En className="inline"> · Date</En></span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[50px] rounded-xl border border-line bg-card px-3.5 text-base text-ink" />
          </label>
          <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 text-[13px] text-mute">Prüfungszentrum<En className="inline"> · Exam centre</En></legend>
            {CENTRES.map(([c, e]) => (
              <label key={c} className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm ${centre === c ? "border-ink bg-ink font-semibold text-paper" : "border-line"}`}>
                <input type="radio" name="centre" className="sr-only" checked={centre === c} onChange={() => setCentre(c)} />{c}{e && <En className={`inline text-xs ${centre === c ? "text-paper opacity-80" : ""}`}> · {e}</En>}
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-ink-2">{date ? `Noch ${daysUntil(date)} Tage. Der Plan richtet sich danach.` : ""}{date && <En>{`${daysUntil(date)} days left. Your plan follows this date.`}</En>}</p>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(2)}><Bi de="Zurück" en="Back" /></Secondary><Primary className="flex-1" onClick={() => go(4)}><Bi de="Weiter" en="Next" /></Primary></div>
        </>
      )}
      {step === 4 && (
        <>
          <Progress step={step} />
          <h1 className="font-serif text-[30px] leading-tight font-semibold">Hier fängst du an.<En className="text-sm">This is where you start.</En></h1>
          <p className="text-[15px] leading-relaxed text-ink-2">Zuerst Lesen: fünf kurze Strategiekarten (je 2 Minuten), dann jeder Prüfungsteil einzeln mit echten Aufgaben. Hören, Schreiben und Sprechen kommen in den nächsten Versionen dazu.<En>First reading: five short strategy cards (2 minutes each), then each exam part on its own with real tasks. Listening, writing and speaking come in the next versions.</En></p>
          <section className="flex flex-col gap-1 rounded-[18px] bg-fog p-4">
            <div className="text-[13px] text-mute">Deine erste Einheit · heute<En className="inline"> · Your first session · today</En></div>
            <div className="font-serif text-[22px] font-semibold">Strategie Lesen Teil 1</div><En className="-mt-1 text-xs">Reading strategy, part 1</En>
            <div className="text-sm text-ink-2">Blog · Richtig oder Falsch · ca. 2 Minuten<En className="inline text-xs"> · about 2 minutes</En></div>
          </section>
          <p className="text-[13px] text-mute">Eine Einstufung (12 Minuten) kommt später. Im Profil kannst du dich anmelden, dann ist dein Fortschritt auf allen Geräten gleich.<En className="text-xs">A placement check (12 minutes) comes later. Sign in under Profil to keep your progress the same on all devices.</En></p>
          <div className="mt-auto flex gap-2.5 pt-4"><Secondary onClick={() => go(3)}><Bi de="Zurück" en="Back" /></Secondary><Primary className="flex-1" onClick={finish}><Bi de="Zu Heute" en="Go to Today" /> <Icon name="play" size={16} /></Primary></div>
        </>
      )}
    </main>
  );
}
