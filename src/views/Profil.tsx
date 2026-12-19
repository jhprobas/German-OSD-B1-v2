"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore, useHydrated } from "@/lib/store";
import { daysUntil } from "@/lib/dates";
import { pickVoice, speak } from "@/lib/speech";
import { PageHead } from "@/components/Shell";
import { Primary, Secondary } from "@/components/ui";
import { useSync, sendLoginLink, verifyCode, signOut } from "@/lib/sync";

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: () => void }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-7 w-[46px] flex-none rounded-full ${on ? "bg-ink" : "bg-line"}`}><span className={`absolute top-[3px] size-[22px] rounded-full bg-paper transition-[left] ${on ? "left-[21px]" : "left-[3px]"}`} /></button>;
}
function Row({ t, s, children }: { t: string; s?: string; children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 border-t border-line py-3.5"><div className="min-w-[200px] flex-1"><div className="text-[15px] font-semibold">{t}</div>{s && <div className="text-[13px] text-mute">{s}</div>}</div>{children}</div>;
}
const Chip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => <button aria-pressed={on} onClick={onClick} className={`min-h-10 rounded-full border px-3.5 text-sm ${on ? "border-ink bg-ink font-semibold text-paper" : "border-line"}`}>{children}</button>;

function Account() {
  const { session, status, lastSync, error } = useSync();
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false); const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<string | null>(null);
  if (session) {
    return (
      <Row t="Konto" s={`${session.user.email} · ${status === "syncing" ? "Wird gespeichert …" : status === "error" ? `Fehler beim Speichern: ${error}` : lastSync ? `Gespeichert um ${new Date(lastSync).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : "Verbunden"}`}>
        <Secondary className="min-h-10 text-sm" onClick={() => signOut()}>Abmelden</Secondary>
      </Row>
    );
  }
  const send = async () => {
    setBusy(true); setMsg(null);
    const { error } = await sendLoginLink(email.trim());
    setBusy(false);
    if (error) setMsg(error.message.includes("rate") ? "Bitte warte kurz und versuche es dann noch einmal." : `Das hat nicht geklappt: ${error.message}`); else setSent(true);
  };
  const verify = async () => {
    setBusy(true); setMsg(null);
    const { error } = await verifyCode(email.trim(), code.trim());
    setBusy(false); if (error) setMsg("Der Code stimmt nicht oder ist abgelaufen.");
  };
  return (
    <section className="border-t border-line py-4" aria-labelledby="konto-h">
      <h2 id="konto-h" className="text-[15px] font-semibold">Konto</h2>
      <p className="text-[13px] text-mute">Melde dich an, damit dein Fortschritt auf allen Geräten gleich ist und nicht verloren geht. Ohne Passwort: du bekommst einen Link per E-Mail.</p>
      {!sent ? (
        <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) send(); }}>
          <label className="sr-only" htmlFor="mail">E-Mail</label>
          <input id="mail" type="email" required autoComplete="email" inputMode="email" placeholder="deine@email.de" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-12 min-w-[220px] flex-1 rounded-xl border border-line bg-card px-3.5 text-base" />
          <Primary className="min-h-12" disabled={busy || !email.includes("@")} onClick={send}>{busy ? "Senden …" : "Anmeldelink senden"}</Primary>
        </form>
      ) : (
        <div className="mt-3 rounded-xl bg-fog p-3.5 text-sm">
          <p><b>Schau in dein Postfach.</b> Öffne den Link in der E-Mail an {email} auf diesem Gerät. Dein Fortschritt hier wird dann mit dem Konto verbunden.</p>
          <details className="mt-2"><summary className="cursor-pointer text-ink-2">Ich habe einen Code bekommen</summary>
            <div className="mt-2 flex gap-2"><input aria-label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} className="min-h-11 w-36 rounded-xl border border-line bg-card px-3 text-base tracking-widest" /><Secondary className="min-h-11" disabled={busy || code.length < 6} onClick={verify}>Bestätigen</Secondary></div>
          </details>
          <button className="mt-2 text-sm font-semibold underline underline-offset-4" onClick={() => { setSent(false); setCode(""); }}>Andere E-Mail</button>
        </div>
      )}
      {msg && <p role="alert" className="mt-2 text-sm text-bad">{msg}</p>}
    </section>
  );
}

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
      <Row t="Einstufung" s="15 Fragen zu Wortschatz und Verbformen, ca. 8 Minuten"><Link href="/einstufung/" className="flex min-h-11 items-center rounded-xl border border-ink px-4 text-sm font-semibold hover:bg-fog">Starten</Link></Row>
      <Row t="Prüfung" s={profile.centre}><input type="date" value={profile.examDate} onChange={(e) => setProfile({ examDate: e.target.value })} aria-label="Prüfungsdatum" className="min-h-10 rounded-xl border border-line bg-card px-3" /></Row>
      <Row t="Zeit pro Tag"><div className="flex gap-2">{([15, 30, 45] as const).map((m) => <Chip key={m} on={profile.minutes === m} onClick={() => setProfile({ minutes: m })}>{m} Min.</Chip>)}</div></Row>
      <Row t="Stimme" s={voiceName ? `Auf diesem Gerät: ${voiceName}` : "Keine deutsche Stimme gefunden. Installiere eine in den Geräte-Einstellungen."}>
        <div className="flex gap-2">{([["m", "Männlich"], ["f", "Weiblich"]] as const).map(([v, l]) => <Chip key={v} on={settings.voice === v} onClick={() => { setSettings({ voice: v }); speak("Guten Tag. So klingt meine Stimme.", { ...settings, voice: v }); }}>{l}</Chip>)}</div>
      </Row>
      <Row t="Tempo der Stimme"><div className="flex gap-2">{[0.75, 0.85, 0.95].map((r) => <Chip key={r} on={settings.rate === r} onClick={() => setSettings({ rate: r })}>{String(r).replace(".", ",")}</Chip>)}</div></Row>
      <Row t="Englisch unter Texten" s="Englische Übersetzung unter deutschen Texten · An als Standard"><Toggle label="Englisch unter Texten" on={settings.showEn} onChange={() => setSettings({ showEn: !settings.showEn })} /></Row>
      <Row t="Dunkles Design"><Toggle label="Dunkles Design" on={settings.dark} onChange={() => setSettings({ dark: !settings.dark })} /></Row>
      <Account />
      <Row t="Fortschritt löschen" s="Setzt alles auf diesem Gerät zurück.">
        <Secondary className="min-h-10 !border-bad text-sm !text-bad" onClick={() => { if (window.confirm("Wirklich den ganzen Fortschritt auf diesem Gerät löschen?")) { resetAll(); location.href = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/willkommen/"; } }}>Löschen</Secondary>
      </Row>
      <p className="mt-6 text-center text-xs text-mute">B1 Praxis 2.0 alpha</p>
    </div>
  );
}
