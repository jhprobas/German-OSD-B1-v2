"use client";
// One player for both kinds of Hören audio: a recording (mp3) or a computer-voice script (sets 2–20).
// Components read it with useSyncExternalStore: subscribe + getSnapshot (a new object only when something changed).
import { pickVoice } from "./speech";
import type { HoerenPart } from "./types";

export type PlayerState = { playing: boolean; t: number; dur: number; ended: boolean; rate: number; error: string };
type Seg = { g: string; text: string };

/** Split script lines into sentences so pauses and seeking work, repeat each block as often as the exam plays it. */
export function buildSegments(tts: NonNullable<HoerenPart["tts"]>): Seg[] {
  const out: Seg[] = [];
  tts.forEach((blk) => {
    for (let r = 0; r < (blk.reps || 1); r++) {
      if (r > 0) out.push({ g: "n", text: "Sie hören den Text noch einmal." });
      blk.lines.forEach(([g, t]) => {
        String(t).split(/(?<=[.!?…])\s+(?=[A-ZÄÖÜ„"0-9])/).forEach((p) => { if (p.trim()) out.push({ g, text: p.trim() }); });
      });
    }
  });
  return out;
}
const estimate = (t: string) => Math.max(1.2, t.length / 13 + 0.35);

export class HoerPlayer {
  private listeners = new Set<() => void>();
  private snap: PlayerState = { playing: false, t: 0, dur: 0, ended: false, rate: 1, error: "" };
  private audio: HTMLAudioElement | null = null;
  private segs: Seg[] = [];
  private est: number[] = [];
  private idx = 0;
  private t0 = 0;
  private tok = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private pitchFix = false;
  readonly kind: "file" | "voice";
  constructor(private part: HoerenPart, private base: string, private gender: "m" | "f" = "m") {
    this.kind = part.audio ? "file" : "voice";
    if (this.kind === "voice") {
      this.segs = buildSegments(part.tts || []);
      this.est = this.segs.map((s) => estimate(s.text));
      this.snap = { ...this.snap, dur: this.est.reduce((a, b) => a + b, 0) };
    }
  }
  subscribe = (cb: () => void) => { this.listeners.add(cb); return () => { this.listeners.delete(cb); }; };
  getSnapshot = () => this.snap;
  private set(p: Partial<PlayerState>) {
    const n = { ...this.snap, ...p };
    if (n.playing === this.snap.playing && n.ended === this.snap.ended && n.rate === this.snap.rate && n.error === this.snap.error && Math.abs(n.t - this.snap.t) < 0.25 && n.dur === this.snap.dur) return;
    this.snap = n; this.listeners.forEach((l) => l());
  }
  private ensureAudio() {
    if (this.audio) return this.audio;
    const a = new Audio(`${this.base}/${this.part.audio}`);
    a.preload = "metadata";
    a.addEventListener("loadedmetadata", () => this.set({ dur: a.duration }));
    a.addEventListener("timeupdate", () => this.set({ t: a.currentTime }));
    a.addEventListener("ended", () => this.set({ playing: false, ended: true, t: a.duration || this.snap.t }));
    a.addEventListener("pause", () => this.set({ playing: false }));
    a.addEventListener("play", () => this.set({ playing: true, ended: false }));
    a.addEventListener("error", () => this.set({ playing: false, error: "Die Aufnahme konnte nicht geladen werden. Prüfe deine Verbindung." }));
    this.audio = a; return a;
  }
  private elapsed() { let s = 0; for (let k = 0; k < this.idx; k++) s += this.est[k]; return s; }
  private voiceFor(g: string) {
    const gg = g === "m" || g === "f" ? g : this.gender;
    return pickVoice(gg);
  }
  private speakFrom(i: number) {
    const tts = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!tts) { this.set({ error: "Dieser Browser hat keine Computerstimme. Bitte Chrome oder Safari benutzen." }); return; }
    tts.cancel();
    const tok = ++this.tok; this.idx = i;
    const vm = pickVoice("m"), vf = pickVoice("f"); this.pitchFix = !vm || !vf || vm === vf;
    for (let k = i; k < this.segs.length; k++) {
      const { g, text } = this.segs[k];
      const u = new SpeechSynthesisUtterance(text.replace(/[…_]+/g, " "));
      u.lang = "de-DE"; const v = this.voiceFor(g); if (v) u.voice = v;
      u.pitch = this.pitchFix ? (g === "m" ? 0.92 : g === "f" ? 1.06 : 1) : 1;
      u.rate = (g === "n" ? 0.95 : 0.92) * this.snap.rate;
      u.onstart = () => { if (tok !== this.tok) return; this.idx = k; this.t0 = Date.now(); this.set({ t: this.elapsed() }); };
      if (k === this.segs.length - 1) u.onend = () => { if (tok !== this.tok) return; this.stopTimer(); this.idx = 0; this.set({ playing: false, ended: true, t: this.snap.dur }); };
      tts.speak(u);
    }
    this.stopTimer();
    this.timer = setInterval(() => { if (tok === this.tok) this.set({ t: Math.min(this.snap.dur, this.elapsed() + Math.min(this.est[this.idx] || 0, ((Date.now() - this.t0) / 1000) * this.snap.rate)) }); }, 300);
    this.set({ playing: true, ended: false });
  }
  private stopTimer() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  play() {
    if (this.kind === "file") { const a = this.ensureAudio(); if (this.snap.ended) a.currentTime = 0; a.playbackRate = this.snap.rate; a.play().catch(() => this.set({ playing: false, error: "Wiedergabe wurde vom Browser gestoppt. Tippe noch einmal auf Abspielen." })); }
    else this.speakFrom(this.snap.ended ? 0 : this.idx);
  }
  pause() {
    if (this.kind === "file") this.audio?.pause();
    else { this.tok++; this.stopTimer(); window.speechSynthesis?.cancel(); this.set({ playing: false }); }
  }
  toggle() { if (this.snap.playing) this.pause(); else this.play(); }
  /** Practice mode only. */
  seek(delta: number) {
    const t = Math.max(0, Math.min(this.snap.dur, this.snap.t + delta));
    if (this.kind === "file") { const a = this.ensureAudio(); a.currentTime = t; this.set({ t, ended: false }); return; }
    let s = 0, i = 0; while (i < this.segs.length - 1 && s + this.est[i] <= t) { s += this.est[i]; i++; }
    const was = this.snap.playing; this.pause(); this.idx = i; this.set({ t: s, ended: false });
    if (was) this.speakFrom(i);
  }
  setRate(r: number) {
    this.set({ rate: r });
    if (this.kind === "file") { if (this.audio) this.audio.playbackRate = r; }
    else if (this.snap.playing) this.speakFrom(this.idx);
  }
  restart() { this.pause(); this.idx = 0; if (this.audio) this.audio.currentTime = 0; this.set({ t: 0, ended: false }); }
  destroy() { this.pause(); this.audio?.removeAttribute("src"); this.audio = null; this.listeners.clear(); }
}
