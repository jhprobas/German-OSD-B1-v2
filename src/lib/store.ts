"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { dayKey } from "./dates";

export type Attempt = { answers: Record<number, string>; done: boolean; correct: number; total: number; at: number };
export type OwnTip = { kind: "wort" | "satz" | "trick"; title: string; note: string; at: number; del?: true };
export type Srs = { box: number; due: number };

type State = {
  profile: { name: string; minutes: 15 | 30 | 45; examDate: string; centre: string; onboarded: boolean };
  settings: { voice: "m" | "f"; rate: number; showEn: boolean; dark: boolean; instant?: boolean; remind?: string; wordsDay?: string; wordsSkip?: string; trick?: string };
  attempts: Record<string, Attempt>; // key: L-<set>-<teil>
  history: { key: string; correct: number; total: number; at: number }[];
  strategies: Record<string, true>; // key: lesen-<teil>
  srs: Record<string, Srs>;
  fixed: Record<string, number>; // Fehlerheft: item key (<part>#<n>) -> time it was answered right again
  kmiss: Record<string, number>; // Fehlerheft: Konjugation form answered wrong (K#<verb>#<pronoun>) -> time
  tips: Record<string, OwnTip>; // the learner's own tips; del keeps a deleted tip deleted after a sync
  hl: Record<string, Record<string, number[]>>; // highlighter: task key -> zone -> word numbers (device only)
  days: string[];
  setProfile: (p: Partial<State["profile"]>) => void;
  setSettings: (s: Partial<State["settings"]>) => void;
  answer: (key: string, n: number, value: string) => void;
  finish: (key: string, correct: number, total: number) => void;
  resetAttempt: (key: string) => void;
  seeStrategy: (id: string) => void;
  fix: (key: string) => void;
  kMiss: (key: string) => void;
  saveTip: (id: string, t: Omit<OwnTip, "at">) => void;
  setMarks: (key: string, zone?: string, words?: number[]) => void; // without a zone: clear the task
  grade: (word: string, result: 0 | 1 | 2) => void;
  resetAll: () => void;
};

const DAY = 86_400_000;
// Leitner boxes: Nochmal stays in box 0 (again in 1 min), Schwer +1 day, Gewusst grows 1, 3, 7, 14, 30 days.
const STEPS = [0, 1, 3, 7, 14, 30];
const today = () => dayKey();
const initial = {
  profile: { name: "", minutes: 30 as const, examDate: "2027-01-15", centre: "Jupiter GSD, Dhaka", onboarded: false },
  settings: { voice: "m" as const, rate: 0.95, showEn: true, dark: false },
  attempts: {}, history: [], strategies: {}, srs: {}, fixed: {}, kmiss: {}, tips: {}, hl: {}, days: [],
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setSettings: (x) => set((s) => ({ settings: { ...s.settings, ...x } })),
      answer: (key, n, value) =>
        set((s) => {
          const a = s.attempts[key] || { answers: {}, done: false, correct: 0, total: 0, at: 0 };
          return { attempts: { ...s.attempts, [key]: { ...a, answers: { ...a.answers, [n]: value }, at: Date.now() } } };
        }),
      finish: (key, correct, total) =>
        set((s) => {
          const a = s.attempts[key] || { answers: {}, done: false, correct: 0, total: 0, at: 0 };
          const d = today();
          return {
            attempts: { ...s.attempts, [key]: { ...a, done: true, correct, total, at: Date.now() } },
            history: [...s.history, { key, correct, total, at: Date.now() }].slice(-400),
            days: s.days.includes(d) ? s.days : [...s.days, d],
          };
        }),
      resetAttempt: (key) => set((s) => { const x = { ...s.attempts }; delete x[key]; const hl = { ...s.hl }; delete hl[key]; return { attempts: x, hl }; }),
      seeStrategy: (id) => set((s) => ({ strategies: { ...s.strategies, [id]: true } })),
      fix: (key) => set((s) => ({ fixed: { ...s.fixed, [key]: Date.now() } })),
      kMiss: (key) => set((s) => ({ kmiss: { ...s.kmiss, [key]: Date.now() } })),
      saveTip: (id, t) => set((s) => ({ tips: { ...s.tips, [id]: { ...t, at: Date.now() } } })),
      setMarks: (key, zone, words) => set((s) => { const hl = { ...s.hl }; if (zone === undefined) delete hl[key]; else hl[key] = { ...hl[key], [zone]: words ?? [] }; return { hl }; }),
      grade: (word, r) =>
        set((s) => {
          const cur = s.srs[word] || { box: 0, due: 0 };
          const box = r === 0 ? 0 : r === 1 ? Math.max(1, cur.box) : Math.min(STEPS.length - 1, cur.box + 1);
          const due = Date.now() + (r === 0 ? 60_000 : STEPS[box] * DAY);
          const d = today();
          return { srs: { ...s.srs, [word]: { box, due } }, days: s.days.includes(d) ? s.days : [...s.days, d] };
        }),
      resetAll: () => set({ ...initial }),
    }),
    { name: "b1praxis2", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

/** True after the saved progress has been read from the device (avoids a flash of empty state). */
export function useHydrated() {
  return useSyncExternalStore(
    (cb) => useStore.persist.onFinishHydration(cb),
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}
/** Current time, read once per mount (keeps render pure). */
export function useNow() {
  return useSyncExternalStore(() => () => {}, () => nowCache, () => 0);
}
const nowCache = typeof window !== "undefined" ? Date.now() : 0;

export const attemptKey = (set: number, teil: number) => `L-${set}-${teil}`;
export const hoerKey = (set: number, teil: number) => `H-${set}-${teil}`;
