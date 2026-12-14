"use client";
// German text-to-speech with the device's voices. Prefers clear male or female voices by name.
const M = ["Markus", "Yannick", "Martin", "Viktor", "Conrad", "Stefan", "Killian", "Jonas", "Florian", "Hans", "Reed"];
const F = ["Anna", "Helena", "Petra", "Katja", "Marlene", "Vicki", "Hedda", "Amala", "Google Deutsch"];
const good = (n: string) => (/enhanced|premium|natural|neural|online/i.test(n) ? 0 : 1);

export function pickVoice(g: "m" | "f") {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const all = speechSynthesis.getVoices().filter((v) => /^de/i.test(v.lang));
  const list = all.filter((v) => (g === "m" ? M : F).some((p) => v.name.includes(p))).sort((a, b) => good(a.name) - good(b.name));
  return list[0] || all.sort((a, b) => good(a.name) - good(b.name))[0] || null;
}
export function speak(text: string, opts: { voice: "m" | "f"; rate: number }) {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  const u = new SpeechSynthesisUtterance(text.replace(/[…_]+/g, " "));
  u.lang = "de-DE"; u.rate = opts.rate;
  const v = pickVoice(opts.voice); if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
  return !!v;
}
