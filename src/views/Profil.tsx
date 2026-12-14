"use client";
import { useEffect, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { daysUntil } from "@/lib/dates";
import { pickVoice, speak } from "@/lib/speech";
import { PageHead } from "@/components/Shell";
import { Secondary } from "@/components/ui";

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-7 w-[46px] flex-none rounded-full ${on ? "bg-ink" : "bg-line"}`}><span className={`absolute top-[3px] size-[22px] rounded-full bg-paper transition-[left] ${on ? "left-[21px]" : "left-[3px]"}`} /></button>;
}
function Row({ t, s, children }: { t: string; s?: string; children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 border-t border-line py-3.5"><div className="min-w-[200px] flex-1"><div className="text-[15px] font-semibold">{t}</div>{s && <div className="text-[13px] text-mute">{s}</div>}</div>{children}</div>;
}
const Chip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => <button aria-pressed={on} onClick={onClick} className={`min-h-10 rounded-full border px-3.5 text-sm ${on ? "border-ink bg-ink font-semibold text-paper" : "border-line"}`}>{children}</button>;

export function Profil() {
  const h = useHydrated(); const { profile, settings, setProfile, setSettings, resetAll, days, history } = useStore();
  const [voiceName, setVoiceName] = useState<string | null>(null);
  useEffect(() => { const upd = () => setVoiceName(pickVoice(settings.voice)?.name ?? null); upd(); if (typeof speechSynthesis !== "undefined") speechSynthesis.onvoiceschanged = upd; }, [settings.voice]);
  useEffect(() => { document.documentElement.dataset.theme = settings.dark ? "dark" : "light"; }, [settings.dark]);
  if (!h) return null;
  return (
    <div className="max-w-[760px]">
      <PageHead title="Profil" sub={`${profile.name || "Ohne Namen"} · ${daysUntil(profile.examDate)} Tage bis zur Prüfung · ${days.length} Lerntage · ${history.length} Übungen`} />
      <Row t="Name"><input value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} maxLength={30} aria-label="Name" className="min-h-10 rounded-xl border border-line bg-card px-3" /></Row>
      <Row t="Prüfung" s={profile.centre}><input type="date" value={profile.examDate} onChange={(e) => setProfile({ examDate: e.target.value })} aria-label="Prüfungsdatum" className="min-h-10 rounded-xl border border-line bg-card px-3" /></Row>
      <Row t="Zeit pro Tag"><div className="flex gap-2">{([15, 30, 45] as const).map((m) => <Chip key={m} on={profile.minutes === m} onClick={() => setProfile({ minutes: m })}>{m} Min.</Chip>)}</div></Row>
      <Row t="Stimme" s={voiceName ? `Auf diesem Gerät: ${voiceName}` : "Keine deutsche Stimme gefunden. Installiere eine in den Geräte-Einstellungen."}>
        <div className="flex gap-2">{([["m", "Männlich"], ["f", "Weiblich"]] as const).map(([v, l]) => <Chip key={v} on={settings.voice === v} onClick={() => { setSettings({ voice: v }); speak("Guten Tag. So klingt meine Stimme.", { ...settings, voice: v }); }}>{l}</Chip>)}</div>
      </Row>
      <Row t="Tempo der Stimme"><div className="flex gap-2">{[0.75, 0.85, 0.95].map((r) => <Chip key={r} on={settings.rate === r} onClick={() => setSettings({ rate: r })}>{String(r).replace(".", ",")}</Chip>)}</div></Row>
      <Row t="Englisch unter Texten" s="Übersetzungen bei Strategien und Übungssätzen"><Toggle label="Englisch unter Texten" on={settings.showEn} onChange={() => setSettings({ showEn: !settings.showEn })} /></Row>
      <Row t="Dunkles Design"><Toggle label="Dunkles Design" on={settings.dark} onChange={() => setSettings({ dark: !settings.dark })} /></Row>
      <Row t="Konto" s="Kommt mit der Anmeldung: Fortschritt auf allen Geräten. Jetzt bleibt alles auf diesem Gerät."><span className="text-sm text-mute">bald</span></Row>
      <Row t="Fortschritt löschen" s="Setzt alles auf diesem Gerät zurück.">
        <Secondary className="min-h-10 !border-bad text-sm !text-bad" onClick={() => { if (window.confirm("Wirklich den ganzen Fortschritt auf diesem Gerät löschen?")) { resetAll(); location.href = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/willkommen/"; } }}>Löschen</Secondary>
      </Row>
      <p className="mt-6 text-center text-xs text-mute">B1 Praxis 2.0 alpha</p>
    </div>
  );
}
