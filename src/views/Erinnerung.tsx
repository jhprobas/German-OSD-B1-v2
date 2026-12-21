"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { En } from "@/components/En";
import { FocusBar, Primary, Secondary } from "@/components/ui";

const TIMES = ["07:00", "13:00", "19:00", "21:00"];
const pad = (n: number) => String(n).padStart(2, "0");

/** A daily calendar event (.ics) with an alert. A web app cannot ring reliably on its own; the phone's calendar can. */
function ics(time: string) {
  const [hh, mm] = time.split(":").map(Number);
  const d = new Date(); d.setDate(d.getDate() + 1);
  const day = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const end = new Date(2000, 0, 1, hh, mm + 15);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//B1 Praxis//DE", "BEGIN:VEVENT", `UID:b1praxis-daily-${day}@b1praxis`, `DTSTAMP:${stamp}`,
    `DTSTART:${day}T${pad(hh)}${pad(mm)}00`, `DTEND:${day}T${pad(end.getHours())}${pad(end.getMinutes())}00`, "RRULE:FREQ=DAILY;UNTIL=20270131T000000Z",
    "SUMMARY:B1 Praxis · 10 Minuten Deutsch", `DESCRIPTION:Heute dran: ${typeof location !== "undefined" ? location.origin : ""}/`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:B1 Praxis", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

export function Erinnerung() {
  const saved = useStore((s) => s.settings.remind); const setSettings = useStore((s) => s.setSettings);
  const [t, setT] = useState(saved || "19:00");
  const add = () => {
    const url = URL.createObjectURL(new Blob([ics(t)], { type: "text/calendar" }));
    const a = document.createElement("a"); a.href = url; a.download = "B1-Praxis-Erinnerung.ics"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setSettings({ remind: t });
  };
  return (
    <>
      <FocusBar close="/" title="Tägliche Erinnerung" sub={saved ? `Im Kalender um ${saved}` : "Aus"} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 py-8">
        <h1 className="font-serif text-[32px] leading-tight font-semibold">Wann lernst du?</h1>
        <p className="text-[16px] text-ink-2">Wir legen einen täglichen Termin in deinem Kalender an. Er erinnert dich mit dem Ton deines Handys, bis zur Prüfung.<En>We add a daily event to your phone calendar. It reminds you with your phone&apos;s own alert, until the exam.</En></p>
        <div role="radiogroup" aria-label="Uhrzeit" className="grid grid-cols-2 gap-2.5">
          {TIMES.map((x) => <button key={x} role="radio" aria-checked={t === x} onClick={() => setT(x)} className={`min-h-12 rounded-xl text-[16px] font-semibold ${t === x ? "bg-ink text-paper" : "border-[1.5px] border-line"}`}>{x}</button>)}
        </div>
        <label className="flex min-h-[52px] items-center gap-3 rounded-xl border-[1.5px] border-line px-4 text-[16px]"><span className="flex-1">Andere Uhrzeit</span><input type="time" value={t} onChange={(e) => e.target.value && setT(e.target.value)} className="min-h-11 bg-transparent font-semibold" /></label>
        <div className="mt-auto flex flex-col gap-2.5 pt-4">
          <Primary onClick={add}>In Kalender eintragen</Primary>
          {saved && <Secondary onClick={() => setSettings({ remind: undefined })}>Als ausgeschaltet markieren</Secondary>}
          <p className="text-center text-[13px] text-mute">Ausschalten: den Termin „B1 Praxis“ im Kalender löschen.</p>
        </div>
      </main>
    </>
  );
}
